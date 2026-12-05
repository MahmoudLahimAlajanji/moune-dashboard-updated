import { useId } from 'react';

export default function InputField({ label, as: Tag = 'input', children, ...props }) {
  const id = useId();
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <Tag {...props} id={id}>{children}</Tag>
  </div>;
}
