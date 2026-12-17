import { Alert } from '@mui/material';

const Notification = ({ notification }) => {
  const { text, type } = notification;

  return (
    <Alert severity={type} sx={{ marginTop: 2 }}>
      {text}
    </Alert>
  );
};

export default Notification;
