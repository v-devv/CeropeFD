export default function Button({ children, onClick, type='button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
    >
      {children}
    </button>
  );
}
