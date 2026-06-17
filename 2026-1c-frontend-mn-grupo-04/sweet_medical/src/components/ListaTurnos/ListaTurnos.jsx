import './ListaTurnos.css'

const ListaTurnos = ({turnos}) => {
  return (
    <ul className="turnos-list">
      {
        turnos.map(turno => (
            <li key={turno.id}>{turno}</li>
        ))
      }
    </ul>
  )
}

export default ListaTurnos;