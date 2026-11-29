import { IonIcon } from '@ionic/react'

function EmptyState({ icon, title, description }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <IonIcon icon={icon} />
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  )
}

export default EmptyState
