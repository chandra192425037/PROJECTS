// Local zero-dependency shim bridging react/jsx-runtime to React.createElement
const React = (typeof window !== 'undefined' ? (window as any).React : {}) || {};

export const Fragment = React.Fragment;

export function jsx(type: any, props: any, key?: any) {
  if (key !== undefined) {
    props = { ...props, key };
  }
  const { children, ...rest } = props || {};
  if (children !== undefined) {
    return React.createElement(type, rest, children);
  }
  return React.createElement(type, rest);
}

export function jsxs(type: any, props: any, key?: any) {
  if (key !== undefined) {
    props = { ...props, key };
  }
  const { children, ...rest } = props || {};
  if (Array.isArray(children)) {
    return React.createElement(type, rest, ...children);
  } else if (children !== undefined) {
    return React.createElement(type, rest, children);
  }
  return React.createElement(type, rest);
}
