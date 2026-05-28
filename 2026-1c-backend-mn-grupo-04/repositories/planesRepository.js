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

        return this.model.find({eliminado: false})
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
                $pull: {coberturasServicios: {servicioId: idCobertura}}
            },
            { returnDocument: 'after' }
        )
    }

    modificarCobertura(idPlan, idCobertura, data) {
        return PlanModel.findOneAndUpdate(
            {
                _id: idPlan,
                "coberturasServicios.servicioId": idCobertura
            },
            {
                $set: {
                    "coberturasServicios.$.nivelCobertura": data.nivelCobertura
                }
            },
            { returnDocument: 'after' }
        )
    }

    static instance(){
        this._instance ||= new this();

        return this._instance;
    }
}