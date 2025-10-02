import React from 'react';
import styles from '../styles/glassCard.module.css';

const GlassCard = ({ 
  children, 
  className = '', 
  variant = 'default',
  hover = true,
  glow = false,
  ...props 
}) => {
  const cardClass = `${styles.card} ${styles[variant]} ${hover ? styles.hover : ''} ${glow ? styles.glow : ''} ${className}`;

  return (
    <div className={cardClass} {...props}>
      <div className={styles.content}>
        {children}
      </div>
      <div className={styles.border}></div>
      {glow && <div className={styles.glowEffect}></div>}
    </div>
  );
};

export default GlassCard;
