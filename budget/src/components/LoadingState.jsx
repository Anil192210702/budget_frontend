export default function LoadingState({ message = 'Loading financial data...' }) {
  return (
    <div className="loading-state" role="status">
      <div className="spinner" />
      <span>{message}</span>
    </div>
  );
}
