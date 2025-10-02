import React from 'react';
import styles from '../styles/loadingSpinner.module.css';

const LoadingSpinner = ({ text = "Loading..." }) => {
  return (
    <div className={styles.container}>
      <div className={styles.spinner}>
        <div className={styles.ring}></div>
        <div className={styles.ring}></div>
        <div className={styles.ring}></div>
        <div className={styles.ball}></div>
      </div>
      <div className={styles.text}>{text}</div>
      <div className={styles.dots}>
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  );
};

export default LoadingSpinner;
