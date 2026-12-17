import ReactDOM from 'react-dom/client';
import App from './App';
import { BrowserRouter as Router } from 'react-router-dom';
import CssBaseLine from '@mui/material/CssBaseline';

ReactDOM.createRoot(document.getElementById('root')).render(
  <Router>
    <CssBaseLine />
    <App />
  </Router>,
);
