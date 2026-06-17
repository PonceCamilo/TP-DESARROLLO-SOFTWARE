import './ListaTurnos.css'

const ListaTurnos = ({turnos}) => {
  return (
    <div className="turnos-list">
      {
        turnos.map(turno => (
          turno
        ))
      }
    </div>
  )
}

export default ListaTurnos;