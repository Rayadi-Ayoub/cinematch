import { useState } from 'react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonPage,
  IonSpinner,
  useIonRouter,
} from '@ionic/react';
import { cameraOutline, filmOutline } from 'ionicons/icons';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/session';
import { getAuthErrorMessage } from '../services/auth';

const initialForm = {
  firstName: '',
  lastName: '',
  age: '',
  email: '',
  password: '',
};

function RegisterPage() {
  const { register } = useAuth();
  const { navigateRoot } = useIonRouter();
  const [form, setForm] = useState(initialForm);
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function takePicture() {
    setError('');
    try {
      const picture = await Camera.getPhoto({
        quality: 85,
        width: 700,
        height: 700,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
      });
      const response = await fetch(picture.webPath);
      const blob = await response.blob();
      setPhoto({ blob, url: picture.webPath });
    } catch (cameraError) {
      if (!/cancel/i.test(cameraError.message || '')) {
        setError(
          'Unable to take a picture. Check camera permission and try again.',
        );
      }
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!photo) {
      setError('Take a profile picture before creating your account.');
      return;
    }
    if (Number(form.age) < 1 || Number(form.age) > 120) {
      setError('Enter an age between 1 and 120.');
      return;
    }

    setBusy(true);
    try {
      await register({ ...form, photoBlob: photo.blob });
      navigateRoot('/tabs/movies');
    } catch (registrationError) {
      setError(getAuthErrorMessage(registrationError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <IonPage>
      <IonContent fullscreen>
        <div className="auth-content">
          <div className="auth-container">
            <div className="auth-brand">
              <IonIcon icon={filmOutline} />
              <span>CINEMATCH</span>
            </div>
            <div className="auth-header">
              <h1>Create your account</h1>
              <p>Join a community built around your taste in movies.</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="name-fields">
                <IonInput
                  className="auth-input"
                  label="First name"
                  labelPlacement="floating"
                  autocomplete="given-name"
                  value={form.firstName}
                  onIonInput={(event) =>
                    updateField('firstName', event.detail.value)
                  }
                  required
                />
                <IonInput
                  className="auth-input"
                  label="Last name"
                  labelPlacement="floating"
                  autocomplete="family-name"
                  value={form.lastName}
                  onIonInput={(event) =>
                    updateField('lastName', event.detail.value)
                  }
                  required
                />
              </div>
              <IonInput
                className="auth-input"
                type="number"
                label="Age"
                labelPlacement="floating"
                min="1"
                max="120"
                value={form.age}
                onIonInput={(event) => updateField('age', event.detail.value)}
                required
              />
              <IonInput
                className="auth-input"
                type="email"
                label="Email address"
                labelPlacement="floating"
                autocomplete="email"
                value={form.email}
                onIonInput={(event) => updateField('email', event.detail.value)}
                required
              />
              <IonInput
                className="auth-input"
                type="password"
                label="Password (6 characters minimum)"
                labelPlacement="floating"
                autocomplete="new-password"
                minlength="6"
                value={form.password}
                onIonInput={(event) =>
                  updateField('password', event.detail.value)
                }
                required
              />

              {photo && (
                <img
                  className="profile-preview"
                  src={photo.url}
                  alt="Profile preview"
                />
              )}
              <IonButton
                fill="outline"
                expand="block"
                type="button"
                onClick={takePicture}
                disabled={busy}
              >
                <IonIcon slot="start" icon={cameraOutline} />
                {photo ? 'Retake profile picture' : 'Take profile picture'}
              </IonButton>

              {error && <p className="form-error">{error}</p>}
              <IonButton
                className="auth-submit"
                expand="block"
                type="submit"
                disabled={busy}
              >
                {busy ? <IonSpinner name="crescent" /> : 'Create account'}
              </IonButton>
            </form>

            <p className="auth-switch">
              Already have an account? <Link to="/login">Log in</Link>
            </p>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
}

export default RegisterPage;
