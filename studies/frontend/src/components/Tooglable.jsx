import { useImperativeHandle, useState } from 'react';

const Tooglable = (props) => {
  const [visible, setVisible] = useState(false);

  const showWhenVisible = { display: visible ? '' : 'none' };
  const hideWhenVisible = { display: visible ? 'none' : '' };

  const toogleVisibility = () => {
    setVisible(!visible);
  };

  useImperativeHandle(props.ref, () => {
    return { toogleVisibility };
  });

  return (
    <>
      <div style={hideWhenVisible}>
        <button onClick={toogleVisibility}>{props.buttonLabel}</button>
      </div>
      <div style={showWhenVisible}>
        {props.children}
        <button onClick={toogleVisibility}>cancel</button>
      </div>
    </>
  );
};

export default Tooglable;
