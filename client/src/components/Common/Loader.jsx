// Loading spinner component

import './Loader.css';

export function Loader({ message = 'Loading...' }) {
  return (
    <div className="loader-image.png">
      <div className="loader-spinner"></div>
      <p className="loader-message">{message}</p>
    </div>
  );
}

