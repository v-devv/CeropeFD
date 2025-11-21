export default function Input({ label, type='text', value, onChange, placeholder }) {
  return (
    <label className="block mb-4">
      <span className="text-sm font-medium">{label}</span>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:ring-2 focus:ring-indigo-200 p-2"
      />
    </label>
  );
}
