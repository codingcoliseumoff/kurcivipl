import React from 'react';
import styles from '../styles/animatedButton.module.css';

const AnimatedButton = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'medium',
  disabled = false,
  className = '',
  ...props 
}) => {
  const buttonClass = `${styles.button} ${styles[variant]} ${styles[size]} ${className}`;

  return (
    <button 
      className={buttonClass} 
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      <span className={styles.content}>{children}</span>
      <div className={styles.ripple}></div>
      <div className={styles.glow}></div>
    </button>
  );
};

export default AnimatedButton;
