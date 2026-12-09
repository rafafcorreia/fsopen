import { useImperativeHandle, useState } from 'react';

const Tooglable = ({ ref, buttonLabel, children }) => {
  const [visible, setVisible] = useState(false);

  const showWhenVisible = { display: visible ? '' : 'none' };
  const hideWhenVisible = { display: visible ? 'none' : '' };

  const toogleVisibility = () => {
    setVisible(!visible);
  };

  useImperativeHandle(ref, () => {
    return { toogleVisibility };
  });

  return (
    <>
      <div style={hideWhenVisible}>
        <button onClick={toogleVisibility}>{buttonLabel}</button>
      </div>
      <div style={showWhenVisible}>
        {children}
        <button onClick={toogleVisibility}>cancel</button>
      </div>
    </>
  );
};

export default Tooglable;
