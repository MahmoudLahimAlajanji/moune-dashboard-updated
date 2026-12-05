export default function Button({ variant = 'primary', className = '', type = 'button', ...props }) {
  const style = variant === 'primary' ? '' : variant;
  return <button type={type} className={`button ${style} ${className}`.trim()} {...props} />;
}
