import bcrypt from "bcrypt";
import { generarToken } from "../config/jwt.js";
import {UsuariosService} from "./usuariosService.js";
import {MedicosService} from "./medicosService.js";
import {PacientesService} from "./pacientesService.js";
import {PasswordIncorrectError, TipoUsuarioNotFoundError} from "../errors/usuariosErrors.js";
import {NotificacionesService} from "./notificacionesService.js";
import {TurnosRepository} from "../repositories/turnosRepository.js";

const SALT_ROUNDS = 10;

export class AuthService {
  constructor( {
    usuariosService = UsuariosService.instance(),
    medicosService = MedicosService.instance(),
    pacientesService = PacientesService.instance(),
    turnosRepository = TurnosRepository.instance(),
    notificacionesService = NotificacionesService.instance(),
               } = {} ) {
    this.usuariosService = usuariosService;
    this.medicosService = medicosService;
    this.pacientesService = pacientesService;
    this.turnosRepository = turnosRepository;
    this.notificacionesService = notificacionesService;
  }

  registrarUsuarios(datos) {
    const { nombreUsuario, password, tipoUsuario, ...resto } = datos;

    if(tipoUsuario !== "PACIENTE" && tipoUsuario !== "MEDICO") {
      throw new TipoUsuarioNotFoundError()
    }

    return bcrypt.hash(password, SALT_ROUNDS).then(passwordHash => {
      return this.usuariosService.crearUsuario({
        nombreUsuario,
        password: passwordHash,
        tipoUsuario
      }).then(nuevoUsuario => {
        if (this.esMedico(tipoUsuario)) {
          return this.medicosService.crearMedico({
            usuario: nombreUsuario,
            nombre: resto.nombre,
            matricula: resto.matricula,
            especialidad: resto.especialidad
          }).then(medico => {
            return this.construirRespuesta(nuevoUsuario, medico);
          }).catch(error => {
            return this.usuariosService.eliminarUsuarioFisico(nuevoUsuario.id)
              .catch(errorRollback => {
                console.error("Falló el rollback del usuario huérfano:", nuevoUsuario.id, errorRollback);
              })
              .then(() => {
                throw error;
              })
          });
        } else {
          return this.pacientesService.crearPaciente({
            usuario: nombreUsuario,
            nombre: resto.nombre,
            dni: resto.dni,
            fechaNacimiento: resto.fechaNacimiento,
            plan: resto.plan
          }).then(paciente => {
            return this.construirRespuesta(nuevoUsuario, paciente);
          }).catch(error => {
            return this.usuariosService.eliminarUsuarioFisico(nuevoUsuario.id)
              .catch(errorRollback => {
                console.error("Falló el rollback del usuario huérfano:", nuevoUsuario.id, errorRollback);
              })
              .then(() => {
                throw error;
              }); //TODO : Si falla la creación del paciente o el medico hay que eliminar el usuario
              //      Los schemas de paciente y médico tienen como referencia al usuario un string que sería el nombre de usuario y no un id, puede dar problemas
          })
        }
      })
    })
  }

  construirRespuesta(usuario, perfil) {
    const token = generarToken({
      idUsuario: usuario.id,
      idPerfil: perfil.id,
      tipoUsuario: usuario.tipoUsuario
    });

    return { token, usuario, perfil };
  }

  loginUsuario(nombreUsuario, password) {
    return this.usuariosService.buscarPorNombreUsuario(nombreUsuario).then(usuario => {
      return bcrypt.compare(password, usuario.password).then(coincide => {
       if (!coincide) {
         throw new PasswordIncorrectError()
       }

       if(this.esMedico(usuario.tipoUsuario)) {
         return this.medicosService.obtenerMedicoPorIdUsuario({usuario : usuario.nombreUsuario}).then(medico => {
           return this.avisarSiTieneTurnoManiana(nombreUsuario).then(() => {
             return this.construirRespuesta(usuario, medico);
           })
         })
       }
       else {
         return this.pacientesService.obtenerPaciente({usuario : usuario.nombreUsuario}).then(paciente => {
           return this.avisarSiTieneTurnoManiana(nombreUsuario).then(() => {
             return this.construirRespuesta(usuario, paciente);
           })
         })
       }
      })
    })
  }

  esMedico(tipoUsuario) {
    return tipoUsuario === "MEDICO"
  }

  avisarSiTieneTurnoManiana(nombreUsuario) {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    return this.turnosRepository.obtenerTurnosEntreFechas(nombreUsuario, now, tomorrow).then(turnos => {
      const notificaciones = turnos.map(turno => {
        return this.turnosRepository.marcarRecordatorioEnviado(turno.id).then(turnoActualizado => {
          if (!turnoActualizado) {
            return;
          }

          return Promise.all([
            this.notificacionesService.crearNotificacion("Sistema", turno.paciente.usuario, "Tiene un turno en las próximas 24 horas"),
            this.notificacionesService.crearNotificacion("Sistema", turno.medico.usuario, "Tiene un turno en las próximas 24 horas")
          ]);
        });
      });

      return Promise.all(notificaciones);
    });
  }

  static instance() {

    this._instance ||= new this()

    return this._instance
  }
}