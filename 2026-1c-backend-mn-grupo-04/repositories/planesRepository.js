import {PlanModel} from "../schemas/planSchema.js";

export class PlanesRepository {

    constructor() {

        this.model = PlanModel;
    }

    crearPlan(data) {

        const nuevoPlan =
            new this.model(data)

        return nuevoPlan.save()
    }

    obtenerPlanPorId(idPlan) {

        return this.model.findById(idPlan)
    }

    obtenerPlanes() {

        return this.model.find()
    }

    modificarPlan(idPlan, data) {

        return this.model.findByIdAndUpdate(idPlan, data, { returnDocument: 'after' }
        )
    }

    eliminarPlanSoft(idPlan) {

        return this.model.findByIdAndUpdate(idPlan, {eliminado: true}, { returnDocument: 'after' })
    }

    obtenerPorObraSocialYNombre(idObraSocial, nombre){
        return this.model.findOne({ obraSocial: idObraSocial, nombre })
    }

    crearCobertura(idPlan, data) {

        return this.model.findByIdAndUpdate(idPlan,
            {
                $push: {
                    coberturasServicios: data
                }
            },
            {
                returnDocument: 'after'
            }
        )
    }

    eliminarCobertura(idPlan, idCobertura) {

        return this.model.findByIdAndUpdate(idPlan,
            {
                $pull: {
                    coberturasServicios: {
                        _id: idCobertura
                    }
                }
            },
            {
                returnDocument: 'after'
            }
        )
    }
    modificarCobertura(idPlan, idCobertura, data) {

        const campos = {}

        if (data.servicioId !== undefined) {
            campos["coberturasServicios.$.servicioId"] = data.servicioId
        }

        if (data.nivelCobertura !== undefined) {
            campos["coberturasServicios.$.nivelCobertura"] = data.nivelCobertura
        }

        return PlanModel.findOneAndUpdate(
            {
                _id: idPlan,
                "coberturasServicios._id": idCobertura
            },
            {
                $set: campos
            },
            {
                returnDocument: 'after'
            }
        )
    }

    static instance(){
        this._instance ||= new this();

        return this._instance;
    }
}