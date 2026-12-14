// Local zero-dependency shim bridging React to window.React
const React = (typeof window !== 'undefined' ? (window as any).React : {}) || {};

export default React;
export const useState = React.useState;
export const useEffect = React.useEffect;
export const useRef = React.useRef;
export const useMemo = React.useMemo;
export const useCallback = React.useCallback;
export const useContext = React.useContext;
export const createContext = React.createContext;
export const createElement = React.createElement;
export const cloneElement = React.cloneElement;
export const Fragment = React.Fragment;
export const Component = React.Component;
export const PureComponent = React.PureComponent;
export const memo = React.memo;
export const forwardRef = React.forwardRef;
