import { useImperativeHandle, useState } from 'react';

const Togglable = (props) => {
  const [visible, setVisible] = useState(false);

  const showWhenVisibile = { display: visible ? '' : 'none' };
  const hideWhenVisible = { display: visible ? 'none' : '' };

  const hide = () => {
    setVisible(false);
  };

  const show = () => {
    setVisible(true);
  };

  useImperativeHandle(props.ref, () => {
    return { hide };
  });

  return (
    <>
      <div style={showWhenVisibile}>
        {props.children}
        <button onClick={hide}>cancel</button>
      </div>
      <div style={hideWhenVisible}>
        <button onClick={show}>{props.btnLabel}</button>
      </div>
    </>
  );
};

export default Togglable;
