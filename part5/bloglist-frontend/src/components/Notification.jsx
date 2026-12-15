const Notification = ({ notification }) => {
  const { message, success } = notification;
  let style;

  const successStyle = {
    color: 'green',
    fontSize: '1.5rem',
    padding: '1rem 0.5rem',
    backgroundColor: 'lightgrey',
    border: '4px solid green',
    borderRadius: '5px',
  };

  const errorStyle = {
    color: 'red',
    fontSize: '1.5rem',
    padding: '1rem 0.5rem',
    backgroundColor: 'lightgrey',
    border: '4px solid red',
    borderRadius: '5px',
  };

  if (success) {
    style = successStyle;
  } else {
    style = errorStyle;
  }

  return <p style={style}>{message}</p>;
};

export default Notification;
