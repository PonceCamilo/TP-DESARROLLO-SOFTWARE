import mongoose from 'mongoose';
import { DisponibilidadHoraria } from '../models/DisponibilidadHoraria.js';

const disponibilidadSchema = new mongoose.Schema({
    medicoId:{
        type: String,
        required: true,
    },
    diaSemana:{
        type: String,
        required: true,
    },
    horaDesde: {
        type: String,
        required: true
    },
    horaHasta: {
        type: String,
        required: true
    },
    sede: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Sede',
    },
    //ESTO ES PARA EL SOFT DELETE
    eliminado: {
        type: Boolean,
        default: false
    }

},{
    timestamps: true,
    //versionKey: false,
    collection: 'disponibilidades'
});

/* ESTO PARA Q NO SEA VEA EL VERSIONKEY EN LOS POPULATE
alojamientoSchema.set('toJSON', {
   versionKey: false
});
*/

//CARGAMOS EL ESQUEMA ALOJAMIENTO (MONGOOSE) A LA ENTIDAD ALOJAMIENTO (NUESTRO DOMINIO)
disponibilidadSchema.loadClass(DisponibilidadHoraria)

//EXPORTAMOS EL MODELO MONGOOSE QUE SE USARA CORRESPONDIENTE AL ESQUEMA
export const DisponibilidadModel = mongoose.model("Disponibilidad", disponibilidadSchema)