// Local zero-dependency shim bridging ReactDOM to window.ReactDOM
const ReactDOM = (typeof window !== 'undefined' ? (window as any).ReactDOM : {}) || {};

export const createRoot = ReactDOM.createRoot;
export const hydrateRoot = ReactDOM.hydrateRoot;
export default ReactDOM;
