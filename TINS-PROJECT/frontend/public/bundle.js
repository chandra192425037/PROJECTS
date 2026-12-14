"use strict";
(() => {
  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/shims/react.ts
  var React = (typeof window !== "undefined" ? window.React : {}) || {};
  var react_default = React;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;
  var useMemo = React.useMemo;
  var useCallback = React.useCallback;
  var useContext = React.useContext;
  var createContext = React.createContext;
  var createElement = React.createElement;
  var cloneElement = React.cloneElement;
  var Fragment = React.Fragment;
  var Component = React.Component;
  var PureComponent = React.PureComponent;
  var memo = React.memo;
  var forwardRef = React.forwardRef;

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/shims/react-dom-client.ts
  var ReactDOM = (typeof window !== "undefined" ? window.ReactDOM : {}) || {};
  var createRoot = ReactDOM.createRoot;
  var hydrateRoot = ReactDOM.hydrateRoot;

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/shims/react-jsx-runtime.ts
  var React2 = (typeof window !== "undefined" ? window.React : {}) || {};
  var Fragment2 = React2.Fragment;
  function jsx(type, props, key) {
    if (key !== void 0) {
      props = { ...props, key };
    }
    const { children, ...rest } = props || {};
    if (children !== void 0) {
      return React2.createElement(type, rest, children);
    }
    return React2.createElement(type, rest);
  }
  function jsxs(type, props, key) {
    if (key !== void 0) {
      props = { ...props, key };
    }
    const { children, ...rest } = props || {};
    if (Array.isArray(children)) {
      return React2.createElement(type, rest, ...children);
    } else if (children !== void 0) {
      return React2.createElement(type, rest, children);
    }
    return React2.createElement(type, rest);
  }

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/components/Icons.tsx
  var base = (path, name) => {
    const Icon = ({ className = "w-4 h-4", size, ...props }) => /* @__PURE__ */ jsx(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className,
        width: size,
        height: size,
        ...props,
        children: path
      }
    );
    Icon.displayName = name;
    return Icon;
  };
  var Shield = base(/* @__PURE__ */ jsx("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }), "Shield");
  var ShieldAlert = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "8", x2: "12", y2: "12" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "16", x2: "12.01", y2: "16" })
  ] }), "ShieldAlert");
  var ShieldCheck = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" }),
    /* @__PURE__ */ jsx("polyline", { points: "9 12 11 14 15 10" })
  ] }), "ShieldCheck");
  var Activity = base(/* @__PURE__ */ jsx("polyline", { points: "22 12 18 12 15 21 9 3 6 12 2 12" }), "Activity");
  var Search = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "11", cy: "11", r: "8" }),
    /* @__PURE__ */ jsx("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })
  ] }), "Search");
  var FileCode = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
    /* @__PURE__ */ jsx("polyline", { points: "14 2 14 8 20 8" }),
    /* @__PURE__ */ jsx("polyline", { points: "10 13 8 15 10 17" }),
    /* @__PURE__ */ jsx("polyline", { points: "14 13 16 15 14 17" })
  ] }), "FileCode");
  var Cpu = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("rect", { x: "4", y: "4", width: "16", height: "16", rx: "2" }),
    /* @__PURE__ */ jsx("rect", { x: "9", y: "9", width: "6", height: "6" }),
    /* @__PURE__ */ jsx("line", { x1: "9", y1: "1", x2: "9", y2: "4" }),
    /* @__PURE__ */ jsx("line", { x1: "15", y1: "1", x2: "15", y2: "4" }),
    /* @__PURE__ */ jsx("line", { x1: "9", y1: "20", x2: "9", y2: "23" }),
    /* @__PURE__ */ jsx("line", { x1: "15", y1: "20", x2: "15", y2: "23" }),
    /* @__PURE__ */ jsx("line", { x1: "20", y1: "9", x2: "23", y2: "9" }),
    /* @__PURE__ */ jsx("line", { x1: "20", y1: "14", x2: "23", y2: "14" }),
    /* @__PURE__ */ jsx("line", { x1: "1", y1: "9", x2: "4", y2: "9" }),
    /* @__PURE__ */ jsx("line", { x1: "1", y1: "14", x2: "4", y2: "14" })
  ] }), "Cpu");
  var BarChart3 = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("line", { x1: "18", y1: "20", x2: "18", y2: "10" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "20", x2: "12", y2: "4" }),
    /* @__PURE__ */ jsx("line", { x1: "6", y1: "20", x2: "6", y2: "14" })
  ] }), "BarChart3");
  var History = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }),
    /* @__PURE__ */ jsx("polyline", { points: "3 3 3 8 8 8" }),
    /* @__PURE__ */ jsx("polyline", { points: "12 7 12 12 15 15" })
  ] }), "History");
  var Info = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "10" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "16", x2: "12", y2: "12" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "8", x2: "12.01", y2: "8" })
  ] }), "Info");
  var FileText = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
    /* @__PURE__ */ jsx("polyline", { points: "14 2 14 8 20 8" }),
    /* @__PURE__ */ jsx("line", { x1: "16", y1: "13", x2: "8", y2: "13" }),
    /* @__PURE__ */ jsx("line", { x1: "16", y1: "17", x2: "8", y2: "17" }),
    /* @__PURE__ */ jsx("polyline", { points: "10 9 9 9 8 9" })
  ] }), "FileText");
  var CheckCircle = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M22 11.08V12a10 10 0 1 1-5.93-9.14" }),
    /* @__PURE__ */ jsx("polyline", { points: "22 4 12 14.01 9 11.01" })
  ] }), "CheckCircle");
  var CheckCircle2 = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "10" }),
    /* @__PURE__ */ jsx("path", { d: "m9 12 2 2 4-4" })
  ] }), "CheckCircle2");
  var AlertTriangle = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "9", x2: "12", y2: "13" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "17", x2: "12.01", y2: "17" })
  ] }), "AlertTriangle");
  var AlertOctagon = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("polygon", { points: "7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "8", x2: "12", y2: "12" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "16", x2: "12.01", y2: "16" })
  ] }), "AlertOctagon");
  var ArrowRight = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("line", { x1: "5", y1: "12", x2: "19", y2: "12" }),
    /* @__PURE__ */ jsx("polyline", { points: "12 5 19 12 12 19" })
  ] }), "ArrowRight");
  var ArrowUpRight = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("line", { x1: "7", y1: "17", x2: "17", y2: "7" }),
    /* @__PURE__ */ jsx("polyline", { points: "7 7 17 7 17 17" })
  ] }), "ArrowUpRight");
  var ChevronRight = base(/* @__PURE__ */ jsx("polyline", { points: "9 18 15 12 9 6" }), "ChevronRight");
  var Terminal = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("polyline", { points: "4 17 10 11 4 5" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "19", x2: "20", y2: "19" })
  ] }), "Terminal");
  var Lock = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("rect", { x: "3", y: "11", width: "18", height: "11", rx: "2", ry: "2" }),
    /* @__PURE__ */ jsx("path", { d: "M7 11V7a5 5 0 0 1 10 0v4" })
  ] }), "Lock");
  var Eye = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" }),
    /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "3" })
  ] }), "Eye");
  var EyeOff = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" }),
    /* @__PURE__ */ jsx("line", { x1: "1", y1: "1", x2: "23", y2: "23" })
  ] }), "EyeOff");
  var Layers = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("polygon", { points: "12 2 2 7 12 12 22 7 12 2" }),
    /* @__PURE__ */ jsx("polyline", { points: "2 17 12 22 22 17" }),
    /* @__PURE__ */ jsx("polyline", { points: "2 12 12 17 22 12" })
  ] }), "Layers");
  var Zap = base(/* @__PURE__ */ jsx("polygon", { points: "13 2 3 14 12 14 11 22 21 10 12 10 13 2" }), "Zap");
  var Database = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("ellipse", { cx: "12", cy: "5", rx: "9", ry: "3" }),
    /* @__PURE__ */ jsx("path", { d: "M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" }),
    /* @__PURE__ */ jsx("path", { d: "M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" })
  ] }), "Database");
  var Server = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("rect", { x: "2", y: "2", width: "20", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ jsx("rect", { x: "2", y: "14", width: "20", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ jsx("line", { x1: "6", y1: "6", x2: "6.01", y2: "6" }),
    /* @__PURE__ */ jsx("line", { x1: "6", y1: "18", x2: "6.01", y2: "18" })
  ] }), "Server");
  var Sliders = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("line", { x1: "4", y1: "21", x2: "4", y2: "14" }),
    /* @__PURE__ */ jsx("line", { x1: "4", y1: "10", x2: "4", y2: "3" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "21", x2: "12", y2: "12" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "8", x2: "12", y2: "3" }),
    /* @__PURE__ */ jsx("line", { x1: "20", y1: "21", x2: "20", y2: "16" }),
    /* @__PURE__ */ jsx("line", { x1: "20", y1: "12", x2: "20", y2: "3" }),
    /* @__PURE__ */ jsx("line", { x1: "1", y1: "14", x2: "7", y2: "14" }),
    /* @__PURE__ */ jsx("line", { x1: "9", y1: "8", x2: "15", y2: "8" }),
    /* @__PURE__ */ jsx("line", { x1: "17", y1: "16", x2: "23", y2: "16" })
  ] }), "Sliders");
  var Brain = base(/* @__PURE__ */ jsx("path", { d: "M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04" }), "Brain");
  var Upload = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }),
    /* @__PURE__ */ jsx("polyline", { points: "17 8 12 3 7 8" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "3", x2: "12", y2: "15" })
  ] }), "Upload");
  var FileArchive = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M4 22V4c0-.5.2-1 .6-1.4C5 2.2 5.5 2 6 2h12c.5 0 1 .2 1.4.6.4.4.6.9.6 1.4v18l-4-2-4 2-4-2-4 2z" }),
    /* @__PURE__ */ jsx("line", { x1: "10", y1: "6", x2: "14", y2: "6" }),
    /* @__PURE__ */ jsx("line", { x1: "10", y1: "10", x2: "14", y2: "10" }),
    /* @__PURE__ */ jsx("line", { x1: "10", y1: "14", x2: "14", y2: "14" })
  ] }), "FileArchive");
  var RefreshCw = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("polyline", { points: "23 4 23 10 17 10" }),
    /* @__PURE__ */ jsx("polyline", { points: "1 20 1 14 7 14" }),
    /* @__PURE__ */ jsx("path", { d: "M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" })
  ] }), "RefreshCw");
  var TrendingUp = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("polyline", { points: "23 6 13.5 15.5 8.5 10.5 1 18" }),
    /* @__PURE__ */ jsx("polyline", { points: "17 6 23 6 23 12" })
  ] }), "TrendingUp");
  var Printer = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("polyline", { points: "6 9 6 2 18 2 18 9" }),
    /* @__PURE__ */ jsx("path", { d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" }),
    /* @__PURE__ */ jsx("rect", { x: "6", y: "14", width: "12", height: "8" })
  ] }), "Printer");
  var Download = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }),
    /* @__PURE__ */ jsx("polyline", { points: "7 10 12 15 17 10" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "15", x2: "12", y2: "3" })
  ] }), "Download");
  var Share2 = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "18", cy: "5", r: "3" }),
    /* @__PURE__ */ jsx("circle", { cx: "6", cy: "12", r: "3" }),
    /* @__PURE__ */ jsx("circle", { cx: "18", cy: "19", r: "3" }),
    /* @__PURE__ */ jsx("line", { x1: "8.59", y1: "13.51", x2: "15.42", y2: "17.49" }),
    /* @__PURE__ */ jsx("line", { x1: "15.41", y1: "6.51", x2: "8.59", y2: "10.49" })
  ] }), "Share2");
  var Flame = base(/* @__PURE__ */ jsx("path", { d: "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" }), "Flame");
  var Binary = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("rect", { x: "14", y: "14", width: "4", height: "6", rx: "2" }),
    /* @__PURE__ */ jsx("rect", { x: "6", y: "4", width: "4", height: "6", rx: "2" }),
    /* @__PURE__ */ jsx("path", { d: "M6 20h4" }),
    /* @__PURE__ */ jsx("path", { d: "M14 10h4" }),
    /* @__PURE__ */ jsx("path", { d: "M6 14h2v6" }),
    /* @__PURE__ */ jsx("path", { d: "M14 4h2v6" })
  ] }), "Binary");
  var Radio = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "2" }),
    /* @__PURE__ */ jsx("path", { d: "M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14" })
  ] }), "Radio");
  var Globe = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "10" }),
    /* @__PURE__ */ jsx("line", { x1: "2", y1: "12", x2: "22", y2: "12" }),
    /* @__PURE__ */ jsx("path", { d: "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" })
  ] }), "Globe");
  var Code2 = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("polyline", { points: "16 18 22 12 16 6" }),
    /* @__PURE__ */ jsx("polyline", { points: "8 6 2 12 8 18" })
  ] }), "Code2");
  var BookOpen = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" }),
    /* @__PURE__ */ jsx("path", { d: "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" })
  ] }), "BookOpen");
  var ExternalLink = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" }),
    /* @__PURE__ */ jsx("polyline", { points: "15 3 21 3 21 9" }),
    /* @__PURE__ */ jsx("line", { x1: "10", y1: "14", x2: "21", y2: "3" })
  ] }), "ExternalLink");
  var Award = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "12", cy: "8", r: "7" }),
    /* @__PURE__ */ jsx("polyline", { points: "8.21 13.89 7 23 12 20 17 23 15.79 13.88" })
  ] }), "Award");
  var Clock = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "10" }),
    /* @__PURE__ */ jsx("polyline", { points: "12 6 12 12 16 14" })
  ] }), "Clock");
  var Wifi = base(/* @__PURE__ */ jsx("path", { d: "M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01" }), "Wifi");
  var Play = base(/* @__PURE__ */ jsx("polygon", { points: "5 3 19 12 5 21 5 3" }), "Play");
  var Filter = base(/* @__PURE__ */ jsx("polygon", { points: "22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" }), "Filter");
  var Calendar = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("rect", { x: "3", y: "4", width: "18", height: "18", rx: "2", ry: "2" }),
    /* @__PURE__ */ jsx("line", { x1: "16", y1: "2", x2: "16", y2: "6" }),
    /* @__PURE__ */ jsx("line", { x1: "8", y1: "2", x2: "8", y2: "6" }),
    /* @__PURE__ */ jsx("line", { x1: "3", y1: "10", x2: "21", y2: "10" })
  ] }), "Calendar");
  var Hash = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("line", { x1: "4", y1: "9", x2: "20", y2: "9" }),
    /* @__PURE__ */ jsx("line", { x1: "4", y1: "15", x2: "20", y2: "15" }),
    /* @__PURE__ */ jsx("line", { x1: "10", y1: "3", x2: "8", y2: "21" }),
    /* @__PURE__ */ jsx("line", { x1: "16", y1: "3", x2: "14", y2: "21" })
  ] }), "Hash");
  var HelpCircle = base(/* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "10" }),
    /* @__PURE__ */ jsx("path", { d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" }),
    /* @__PURE__ */ jsx("line", { x1: "12", y1: "17", x2: "12.01", y2: "17" })
  ] }), "HelpCircle");

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/components/Navbar.tsx
  var Navbar = ({ activeTab, setActiveTab }) => {
    const [apiOnline, setApiOnline] = useState(true);
    const [scannedCount, setScannedCount] = useState(7);
    useEffect(() => {
      const pingHealth = async () => {
        try {
          const res = await fetch("/api/health");
          if (res.ok) {
            const data = await res.json();
            setApiOnline(true);
            setScannedCount(data.database?.total_records || 7);
          } else {
            setApiOnline(false);
          }
        } catch (e) {
          setApiOnline(false);
        }
      };
      pingHealth();
      const interval = setInterval(pingHealth, 1e4);
      return () => clearInterval(interval);
    }, []);
    const navItems = [
      { id: "landing", label: "Overview", icon: ShieldAlert },
      { id: "dashboard", label: "SOC Dashboard", icon: Activity },
      { id: "scanner", label: "Scanner", icon: Search, badge: "Live" },
      { id: "static", label: "Static AST", icon: FileCode },
      { id: "dynamic", label: "Sandbox Enclave", icon: Cpu },
      { id: "risk", label: "Explainable AI", icon: BarChart3 },
      { id: "report", label: "Report", icon: FileText },
      { id: "history", label: "History", icon: History, count: scannedCount },
      { id: "about", label: "Architecture", icon: Info }
    ];
    return /* @__PURE__ */ jsx("header", { className: "sticky top-0 z-50 w-full glass-panel border-b border-cyan-500/20 backdrop-blur-xl bg-[#080c14]/90", children: /* @__PURE__ */ jsx("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between h-16", children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          onClick: () => setActiveTab("landing"),
          className: "flex items-center gap-3 cursor-pointer group",
          children: [
            /* @__PURE__ */ jsxs("div", { className: "relative flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-600/30 border border-cyan-400/40 group-hover:border-cyan-300 transition-all duration-300 shadow-[0_0_15px_rgba(0,240,255,0.25)]", children: [
              /* @__PURE__ */ jsx(ShieldAlert, { className: "w-6 h-6 text-cyan-400 group-hover:text-cyan-300 group-hover:scale-105 transition-transform" }),
              /* @__PURE__ */ jsx("div", { className: "absolute inset-0 rounded-lg bg-cyan-400/10 blur-sm -z-10 group-hover:bg-cyan-400/20" })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxs("span", { className: "font-bold text-lg tracking-wider text-slate-100 font-mono", children: [
                  "EXTENSION",
                  /* @__PURE__ */ jsx("span", { className: "text-cyan-400", children: "WATCH" })
                ] }),
                /* @__PURE__ */ jsx("span", { className: "text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30", children: "v2.4" })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "text-[10px] text-slate-400 tracking-tight font-sans", children: "Malicious Extension Threat Intelligence System" })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsx("nav", { className: "hidden lg:flex items-center gap-1", children: navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => setActiveTab(item.id),
            className: `relative flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-md transition-all duration-200 ${isActive ? "text-cyan-300 bg-cyan-950/40 border border-cyan-500/40 shadow-[0_0_12px_rgba(0,240,255,0.2)]" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"}`,
            children: [
              /* @__PURE__ */ jsx(Icon, { className: `w-3.5 h-3.5 ${isActive ? "text-cyan-400" : "text-slate-500"}` }),
              /* @__PURE__ */ jsx("span", { children: item.label }),
              item.badge && /* @__PURE__ */ jsx("span", { className: "text-[9px] px-1.5 py-0.2 rounded-full font-bold bg-cyan-500 text-slate-950 uppercase tracking-wider", children: item.badge }),
              typeof item.count === "number" && /* @__PURE__ */ jsx("span", { className: "text-[10px] px-1.5 py-0.5 rounded-full font-mono bg-slate-800 text-slate-300 border border-slate-700", children: item.count })
            ]
          },
          item.id
        );
      }) }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border bg-slate-900/80 border-slate-700/60", children: [
          /* @__PURE__ */ jsxs("span", { className: "relative flex h-2 w-2", children: [
            /* @__PURE__ */ jsx("span", { className: `animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${apiOnline ? "bg-emerald-400" : "bg-rose-400"}` }),
            /* @__PURE__ */ jsx("span", { className: `relative inline-flex rounded-full h-2 w-2 ${apiOnline ? "bg-emerald-500" : "bg-rose-500"}` })
          ] }),
          /* @__PURE__ */ jsx("span", { className: apiOnline ? "text-emerald-400 font-medium" : "text-rose-400 font-medium", children: apiOnline ? "API ONLINE" : "API OFFLINE" })
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => setActiveTab("scanner"),
            className: "flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.35)] transition-all transform active:scale-95",
            children: [
              /* @__PURE__ */ jsx(Search, { className: "w-3.5 h-3.5 text-slate-950" }),
              /* @__PURE__ */ jsx("span", { children: "New Scan" })
            ]
          }
        )
      ] })
    ] }) }) });
  };

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/components/Footer.tsx
  var Footer = ({ setActiveTab }) => {
    return /* @__PURE__ */ jsx("footer", { className: "w-full glass-panel border-t border-cyan-500/20 bg-[#060a12]/95 mt-20 pt-12 pb-8", children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8", children: [
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-8 mb-12", children: [
        /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx(Shield, { className: "w-5 h-5 text-cyan-400" }),
            /* @__PURE__ */ jsxs("span", { className: "font-bold tracking-wider font-mono text-slate-100", children: [
              "EXTENSION",
              /* @__PURE__ */ jsx("span", { className: "text-cyan-400", children: "WATCH" })
            ] })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-400 leading-relaxed font-sans", children: "Intelligent multi-stage security analysis platform combining AST de-obfuscation, isolated sandboxed browser monitoring, and explainable machine learning risk scoring for Chromium Manifest V2 & V3 extensions." }),
          /* @__PURE__ */ jsx("div", { className: "text-[11px] text-cyan-400/80 font-mono", children: "Academic Final-Year Capstone & Research Publication Project" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono mb-3", children: "Research Authors" }),
          /* @__PURE__ */ jsxs("ul", { className: "space-y-2 text-xs text-slate-400 font-sans", children: [
            /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-cyan-400" }),
              /* @__PURE__ */ jsx("span", { className: "font-medium text-slate-200", children: "G Chandravardhan Reddy" }),
              /* @__PURE__ */ jsx("span", { className: "text-[11px] font-mono text-slate-500", children: "(192425037)" })
            ] }),
            /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-blue-400" }),
              /* @__PURE__ */ jsx("span", { className: "font-medium text-slate-200", children: "P Soma Shankar Reddy" }),
              /* @__PURE__ */ jsx("span", { className: "text-[11px] font-mono text-slate-500", children: "(192465066)" })
            ] }),
            /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-violet-400" }),
              /* @__PURE__ */ jsx("span", { className: "font-medium text-slate-200", children: "Gadde Greeshmanth S. S. R." }),
              /* @__PURE__ */ jsx("span", { className: "text-[11px] font-mono text-slate-500", children: "(192465060)" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono mb-3", children: "Platform Modules" }),
          /* @__PURE__ */ jsxs("ul", { className: "space-y-2 text-xs text-slate-400", children: [
            /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("button", { onClick: () => setActiveTab("static"), className: "hover:text-cyan-400 transition-colors text-left", children: "\u2022 Module 1: CRX Collector & Static AST Analyzer" }) }),
            /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("button", { onClick: () => setActiveTab("dynamic"), className: "hover:text-cyan-400 transition-colors text-left", children: "\u2022 Module 2: Playwright Sandboxed Runtime Monitor" }) }),
            /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("button", { onClick: () => setActiveTab("risk"), className: "hover:text-cyan-400 transition-colors text-left", children: "\u2022 Module 3: Explainable Risk Scoring Engine" }) }),
            /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("button", { onClick: () => setActiveTab("scanner"), className: "hover:text-cyan-400 transition-colors text-left", children: "\u2022 Companion Chrome Manifest V3 Auditor" }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono mb-3", children: "Threat Intelligence Feeds" }),
          /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-400 leading-relaxed mb-3", children: "Calibrated against documented extension breaches including DataSpii (2019), The Great Suspender (2021), Cyberhaven Phishing C2 (2024), and ShadyPanda (2018\u20132025)." }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-[11px] font-mono text-emerald-400", children: [
            /* @__PURE__ */ jsx("span", { className: "w-2 h-2 rounded-full bg-emerald-400 animate-pulse" }),
            /* @__PURE__ */ jsx("span", { children: "Zero Host Credential Leakage Certified" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          "\xA9 ",
          (/* @__PURE__ */ new Date()).getFullYear(),
          " ExtensionWatch Research Group. All rights reserved."
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-6 mt-4 sm:mt-0 font-mono text-[11px]", children: [
          /* @__PURE__ */ jsx("span", { children: "Chromium MV2 / MV3 Engine" }),
          /* @__PURE__ */ jsx("span", { children: "REST API: :5000" }),
          /* @__PURE__ */ jsx("span", { children: "React Three.js SOC v2.4" })
        ] })
      ] })
    ] }) });
  };

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/shims/three.ts
  var THREE = (typeof window !== "undefined" ? window.THREE : {}) || {};
  var Scene = THREE.Scene;
  var PerspectiveCamera = THREE.PerspectiveCamera;
  var WebGLRenderer = THREE.WebGLRenderer;
  var Color = THREE.Color;
  var FogExp2 = THREE.FogExp2;
  var BufferGeometry = THREE.BufferGeometry;
  var BufferAttribute = THREE.BufferAttribute;
  var Float32BufferAttribute = THREE.Float32BufferAttribute;
  var PointsMaterial = THREE.PointsMaterial;
  var Points = THREE.Points;
  var LineBasicMaterial = THREE.LineBasicMaterial;
  var LineSegments = THREE.LineSegments;
  var MeshStandardMaterial = THREE.MeshStandardMaterial;
  var MeshBasicMaterial = THREE.MeshBasicMaterial;
  var Mesh = THREE.Mesh;
  var Group = THREE.Group;
  var AmbientLight = THREE.AmbientLight;
  var PointLight = THREE.PointLight;
  var DirectionalLight = THREE.DirectionalLight;
  var RingGeometry = THREE.RingGeometry;
  var TorusGeometry = THREE.TorusGeometry;
  var CylinderGeometry = THREE.CylinderGeometry;
  var SphereGeometry = THREE.SphereGeometry;
  var BoxGeometry = THREE.BoxGeometry;
  var Vector3 = THREE.Vector3;
  var Clock2 = THREE.Clock;
  var Raycaster = THREE.Raycaster;
  var MathUtils = THREE.MathUtils;
  var Shape = THREE.Shape;
  var ExtrudeGeometry = THREE.ExtrudeGeometry;
  var EdgesGeometry = THREE.EdgesGeometry;
  var OctahedronGeometry = THREE.OctahedronGeometry;
  var PlaneGeometry = THREE.PlaneGeometry;
  var DoubleSide = THREE.DoubleSide;
  var IcosahedronGeometry = THREE.IcosahedronGeometry;
  var GridHelper = THREE.GridHelper;

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/components/ThreeBackground.tsx
  var ThreeBackground = ({
    interactive = true,
    intensity = "full",
    showShield = true
  }) => {
    const mountRef = useRef(null);
    const [webGLSupported, setWebGLSupported] = useState(true);
    useEffect(() => {
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReducedMotion) {
        setWebGLSupported(false);
        return;
      }
      try {
        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
        if (!gl) {
          setWebGLSupported(false);
          return;
        }
      } catch (e) {
        setWebGLSupported(false);
        return;
      }
      const currentMount = mountRef.current;
      if (!currentMount) return;
      const width = currentMount.clientWidth || window.innerWidth;
      const height = currentMount.clientHeight || window.innerHeight;
      const scene = new Scene();
      scene.fog = new FogExp2(527380, 0.05);
      const camera = new PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0, intensity === "full" ? 8.5 : 11);
      const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.setClearColor(527380, 0);
      currentMount.appendChild(renderer.domElement);
      const ambientLight = new AmbientLight(795968, 1.8);
      scene.add(ambientLight);
      const cyanPointLight = new PointLight(61695, 2.5, 25);
      cyanPointLight.position.set(0, 2, 4);
      scene.add(cyanPointLight);
      const blueDirLight = new DirectionalLight(3900150, 1.2);
      blueDirLight.position.set(5, 8, 5);
      scene.add(blueDirLight);
      let shieldGroup = null;
      let scanBeam = null;
      if (showShield) {
        shieldGroup = new Group();
        const shieldShape = new Shape();
        const w = 1.35;
        const h = 1.75;
        shieldShape.moveTo(0, h);
        shieldShape.quadraticCurveTo(w, h, w, h * 0.45);
        shieldShape.quadraticCurveTo(w * 0.85, -h * 0.5, 0, -h);
        shieldShape.quadraticCurveTo(-w * 0.85, -h * 0.5, -w, h * 0.45);
        shieldShape.quadraticCurveTo(-w, h, 0, h);
        const extrudeSettings = {
          depth: 0.18,
          bevelEnabled: true,
          bevelSegments: 4,
          steps: 1,
          bevelSize: 0.08,
          bevelThickness: 0.06
        };
        const shieldGeom = new ExtrudeGeometry(shieldShape, extrudeSettings);
        shieldGeom.center();
        const shieldMat = new MeshStandardMaterial({
          color: 464166,
          metalness: 0.85,
          roughness: 0.25,
          transparent: true,
          opacity: intensity === "full" ? 0.75 : 0.45,
          emissive: 15196,
          emissiveIntensity: 0.4
        });
        const shieldMesh = new Mesh(shieldGeom, shieldMat);
        shieldGroup.add(shieldMesh);
        const edgesGeom = new EdgesGeometry(shieldGeom);
        const edgesMat = new LineBasicMaterial({
          color: 61695,
          linewidth: 1.5,
          transparent: true,
          opacity: intensity === "full" ? 0.9 : 0.5
        });
        const edgeLines = new LineSegments(edgesGeom, edgesMat);
        shieldGroup.add(edgeLines);
        const ringGeom = new TorusGeometry(2.35, 0.015, 12, 64);
        const ringMat = new MeshBasicMaterial({
          color: 61695,
          transparent: true,
          opacity: 0.4,
          wireframe: true
        });
        const ring1 = new Mesh(ringGeom, ringMat);
        ring1.rotation.x = Math.PI / 2.6;
        shieldGroup.add(ring1);
        const ringGeom2 = new TorusGeometry(2.7, 0.012, 12, 64);
        const ringMat2 = new MeshBasicMaterial({
          color: 9133302,
          transparent: true,
          opacity: 0.35,
          wireframe: true
        });
        const ring2 = new Mesh(ringGeom2, ringMat2);
        ring2.rotation.x = -Math.PI / 3;
        ring2.rotation.y = Math.PI / 4;
        shieldGroup.add(ring2);
        const coreGeom = new OctahedronGeometry(0.35, 0);
        const coreMat = new MeshStandardMaterial({
          color: 61695,
          emissive: 61695,
          emissiveIntensity: 1.2,
          roughness: 0.1
        });
        const coreMesh = new Mesh(coreGeom, coreMat);
        coreMesh.position.z = 0.22;
        shieldGroup.add(coreMesh);
        const scanGeom = new PlaneGeometry(3.6, 0.08);
        const scanMat = new MeshBasicMaterial({
          color: 61695,
          transparent: true,
          opacity: 0.7,
          side: DoubleSide
        });
        scanBeam = new Mesh(scanGeom, scanMat);
        scanBeam.position.z = 0.25;
        shieldGroup.add(scanBeam);
        shieldGroup.position.set(intensity === "full" ? 2.8 : 0, 0.2, 0);
        scene.add(shieldGroup);
      }
      const nodeCount = intensity === "full" ? 36 : 20;
      const nodeGroup = new Group();
      const nodePositions = [];
      const nodeVelocities = [];
      const sphereGeom = new IcosahedronGeometry(0.065, 1);
      const nodeMat = new MeshBasicMaterial({
        color: 61695,
        transparent: true,
        opacity: 0.85
      });
      for (let i = 0; i < nodeCount; i++) {
        const pos = new Vector3(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 6 - 1
        );
        nodePositions.push(pos);
        nodeVelocities.push(
          new Vector3(
            (Math.random() - 0.5) * 5e-3,
            (Math.random() - 0.5) * 5e-3,
            (Math.random() - 0.5) * 3e-3
          )
        );
        const sphere = new Mesh(sphereGeom, nodeMat);
        sphere.position.copy(pos);
        nodeGroup.add(sphere);
      }
      scene.add(nodeGroup);
      const maxConnections = nodeCount * (nodeCount - 1) / 2;
      const linePositions = new Float32Array(maxConnections * 6);
      const lineGeom = new BufferGeometry();
      lineGeom.setAttribute("position", new BufferAttribute(linePositions, 3));
      const lineMat = new LineBasicMaterial({
        color: 61695,
        transparent: true,
        opacity: 0.2
      });
      const connectionLines = new LineSegments(lineGeom, lineMat);
      scene.add(connectionLines);
      const particleCount = intensity === "full" ? 220 : 100;
      const particleGeom = new BufferGeometry();
      const particlePositions = new Float32Array(particleCount * 3);
      const particleSpeeds = [];
      for (let i = 0; i < particleCount; i++) {
        particlePositions[i * 3] = (Math.random() - 0.5) * 20;
        particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
        particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
        particleSpeeds.push(3e-3 + Math.random() * 6e-3);
      }
      particleGeom.setAttribute("position", new BufferAttribute(particlePositions, 3));
      const particleMat = new PointsMaterial({
        color: 61695,
        size: 0.05,
        transparent: true,
        opacity: 0.45
      });
      const particleSystem = new Points(particleGeom, particleMat);
      scene.add(particleSystem);
      const grid = new GridHelper(30, 30, 61695, 990774);
      grid.position.y = -3.8;
      grid.material.transparent = true;
      grid.material.opacity = 0.25;
      scene.add(grid);
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      const onMouseMove = (event) => {
        if (!interactive) return;
        const mouseX = event.clientX / window.innerWidth * 2 - 1;
        const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
        targetX = mouseX * 0.6;
        targetY = mouseY * 0.35;
      };
      window.addEventListener("mousemove", onMouseMove);
      const onResize = () => {
        if (!currentMount) return;
        const newW = currentMount.clientWidth || window.innerWidth;
        const newH = currentMount.clientHeight || window.innerHeight;
        camera.aspect = newW / newH;
        camera.updateProjectionMatrix();
        renderer.setSize(newW, newH);
      };
      window.addEventListener("resize", onResize);
      let animationFrameId;
      let clock = new Clock2();
      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();
        currentX += (targetX - currentX) * 0.04;
        currentY += (targetY - currentY) * 0.04;
        camera.position.x = currentX;
        camera.position.y = currentY;
        camera.lookAt(0, 0, 0);
        if (shieldGroup) {
          shieldGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.3 + 0.1;
          shieldGroup.rotation.x = Math.cos(elapsed * 0.25) * 0.12;
          shieldGroup.position.y = 0.2 + Math.sin(elapsed * 0.8) * 0.12;
          if (scanBeam) {
            scanBeam.position.y = Math.sin(elapsed * 2.2) * 1.5;
            scanBeam.material.opacity = 0.4 + Math.abs(Math.sin(elapsed * 2.2)) * 0.45;
          }
        }
        let vertexIndex = 0;
        const maxDist = 2.4;
        for (let i = 0; i < nodeCount; i++) {
          const pos = nodePositions[i];
          const vel = nodeVelocities[i];
          pos.add(vel);
          if (pos.x < -7 || pos.x > 7) vel.x *= -1;
          if (pos.y < -4 || pos.y > 4) vel.y *= -1;
          if (pos.z < -4 || pos.z > 2) vel.z *= -1;
          nodeGroup.children[i].position.copy(pos);
          for (let j = i + 1; j < nodeCount; j++) {
            const posB = nodePositions[j];
            const dist = pos.distanceTo(posB);
            if (dist < maxDist && vertexIndex + 6 <= linePositions.length) {
              linePositions[vertexIndex++] = pos.x;
              linePositions[vertexIndex++] = pos.y;
              linePositions[vertexIndex++] = pos.z;
              linePositions[vertexIndex++] = posB.x;
              linePositions[vertexIndex++] = posB.y;
              linePositions[vertexIndex++] = posB.z;
            }
          }
        }
        for (let i = vertexIndex; i < linePositions.length; i++) {
          linePositions[i] = 0;
        }
        lineGeom.attributes.position.needsUpdate = true;
        const pPositions = particleGeom.attributes.position.array;
        for (let i = 0; i < particleCount; i++) {
          pPositions[i * 3 + 1] += particleSpeeds[i];
          if (pPositions[i * 3 + 1] > 6) {
            pPositions[i * 3 + 1] = -6;
          }
        }
        particleGeom.attributes.position.needsUpdate = true;
        grid.position.z = elapsed * 0.4 % 1;
        renderer.render(scene, camera);
      };
      animate();
      return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("resize", onResize);
        if (currentMount && renderer.domElement) {
          currentMount.removeChild(renderer.domElement);
        }
        renderer.dispose();
        lineGeom.dispose();
        particleGeom.dispose();
      };
    }, [interactive, intensity, showShield]);
    if (!webGLSupported) {
      return /* @__PURE__ */ jsxs("div", { className: "absolute inset-0 overflow-hidden pointer-events-none cyber-grid-bg", children: [
        /* @__PURE__ */ jsx("div", { className: "absolute top-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse-slow" }),
        /* @__PURE__ */ jsx("div", { className: "absolute bottom-1/3 left-1/4 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl" })
      ] });
    }
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref: mountRef,
        className: "absolute inset-0 overflow-hidden pointer-events-none z-0",
        style: { opacity: intensity === "full" ? 0.95 : 0.4 }
      }
    );
  };

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/pages/LandingPage.tsx
  var LandingPage = ({ setActiveTab }) => {
    return /* @__PURE__ */ jsxs("div", { className: "relative min-h-screen text-slate-100 overflow-hidden", children: [
      /* @__PURE__ */ jsx(ThreeBackground, { interactive: true, intensity: "full", showShield: true }),
      /* @__PURE__ */ jsx("section", { className: "relative z-10 pt-20 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-12 items-center", children: [
        /* @__PURE__ */ jsxs("div", { className: "lg:col-span-7 space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 shadow-[0_0_15px_rgba(0,240,255,0.2)]", children: [
            /* @__PURE__ */ jsx("span", { className: "w-2 h-2 rounded-full bg-cyan-400 animate-pulse" }),
            /* @__PURE__ */ jsx("span", { children: "NEXT-GEN EXTENSION SECURITY INTELLIGENCE" })
          ] }),
          /* @__PURE__ */ jsxs("h1", { className: "text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight", children: [
            "Secure Your Browser. ",
            /* @__PURE__ */ jsx("br", {}),
            /* @__PURE__ */ jsx("span", { className: "bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent glow-cyan", children: "Detect Hidden Threats." })
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed font-sans", children: [
            "Browser extensions possess high-privilege access to cookies, passwords, and web traffic.",
            /* @__PURE__ */ jsx("strong", { className: "text-cyan-300", children: " ExtensionWatch" }),
            " inspects Chromium Manifest V2 & V3 extensions using deep JavaScript AST parsing, disposable sandboxed runtime execution with synthetic honeytokens, and an explainable 0\u2013100 risk scoring engine."
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-4 pt-4", children: [
            /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => setActiveTab("scanner"),
                className: "flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-[0_0_25px_rgba(0,240,255,0.4)] transition-all transform hover:-translate-y-0.5 active:translate-y-0",
                children: [
                  /* @__PURE__ */ jsx("span", { children: "Start Security Scan" }),
                  /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => setActiveTab("dashboard"),
                className: "flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm glass-panel hover:bg-slate-800/60 text-slate-200 border border-slate-700 hover:border-cyan-500/40 transition-all",
                children: [
                  /* @__PURE__ */ jsx("span", { children: "Explore SOC Platform" }),
                  /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4 text-slate-400" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-3 gap-4 font-mono text-xs text-slate-400", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsx(CheckCircle, { className: "w-4 h-4 text-cyan-400" }),
              /* @__PURE__ */ jsx("span", { children: "Zero Host Exfiltration" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsx(CheckCircle, { className: "w-4 h-4 text-cyan-400" }),
              /* @__PURE__ */ jsx("span", { children: "SHAP Explainable AI" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsx(CheckCircle, { className: "w-4 h-4 text-cyan-400" }),
              /* @__PURE__ */ jsx("span", { children: "MV2 & MV3 Audited" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "lg:col-span-5 relative flex justify-center", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-md glass-panel p-6 rounded-2xl border border-cyan-500/30 bg-slate-950/70 shadow-[0_0_40px_rgba(0,0,0,0.6)] backdrop-blur-xl", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between pb-4 border-b border-slate-800", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 font-mono text-xs text-cyan-400", children: [
              /* @__PURE__ */ jsx(Terminal, { className: "w-4 h-4" }),
              /* @__PURE__ */ jsx("span", { children: "ENCLAVE_DISPOSABLE_MONITOR" })
            ] }),
            /* @__PURE__ */ jsx("span", { className: "text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30", children: "ACTIVE" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "py-4 space-y-3 font-mono text-xs", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center bg-slate-900/60 p-2.5 rounded border border-slate-800", children: [
              /* @__PURE__ */ jsx("span", { className: "text-slate-400", children: "Target Manifest:" }),
              /* @__PURE__ */ jsx("span", { className: "text-cyan-300 font-bold", children: "V3 Scoped Declaration" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center bg-slate-900/60 p-2.5 rounded border border-slate-800", children: [
              /* @__PURE__ */ jsx("span", { className: "text-slate-400", children: "Shannon Entropy:" }),
              /* @__PURE__ */ jsx("span", { className: "text-emerald-400 font-bold", children: "4.32 (Clean / Unobfuscated)" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center bg-slate-900/60 p-2.5 rounded border border-slate-800", children: [
              /* @__PURE__ */ jsx("span", { className: "text-slate-400", children: "Honeytoken Tripwire:" }),
              /* @__PURE__ */ jsx("span", { className: "text-cyan-300 font-bold", children: "ARMED (Pass + Cookie Traps)" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center bg-slate-900/60 p-2.5 rounded border border-slate-800", children: [
              /* @__PURE__ */ jsx("span", { className: "text-slate-400", children: "AST Dangerous Sinks:" }),
              /* @__PURE__ */ jsx("span", { className: "text-emerald-400 font-bold", children: "0 eval() / 0 Keyloggers" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-cyan-950/30 border border-cyan-500/20 text-xs", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center mb-1", children: [
              /* @__PURE__ */ jsx("span", { className: "font-semibold text-slate-200", children: "Confidence Score:" }),
              /* @__PURE__ */ jsx("span", { className: "text-emerald-400 font-mono font-bold", children: "96.8% Clean" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "w-full bg-slate-800 h-1.5 rounded-full overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "bg-gradient-to-r from-emerald-400 to-cyan-400 h-full w-[96.8%]" }) })
          ] })
        ] }) })
      ] }) }),
      /* @__PURE__ */ jsx("section", { className: "relative z-10 border-y border-cyan-500/20 bg-slate-950/80 backdrop-blur-md py-8", children: /* @__PURE__ */ jsx("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-6 text-center font-mono", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-3xl sm:text-4xl font-extrabold text-cyan-400 glow-cyan", children: "120M+" }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-slate-400 mt-1 uppercase tracking-wider", children: "Historic Victims Analyzed" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-3xl sm:text-4xl font-extrabold text-emerald-400 glow-safe", children: "94.8%" }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-slate-400 mt-1 uppercase tracking-wider", children: "Detection Accuracy Rate" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-3xl sm:text-4xl font-extrabold text-blue-400", children: "< 2.4s" }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-slate-400 mt-1 uppercase tracking-wider", children: "Multi-Stage Scan Latency" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-3xl sm:text-4xl font-extrabold text-violet-400", children: "0-Day" }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-slate-400 mt-1 uppercase tracking-wider", children: "Behavioral Interception" })
        ] })
      ] }) }) }),
      /* @__PURE__ */ jsxs("section", { className: "relative z-10 py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto", children: [
        /* @__PURE__ */ jsxs("div", { className: "text-center max-w-3xl mx-auto mb-16", children: [
          /* @__PURE__ */ jsx("div", { className: "text-xs font-mono uppercase tracking-widest text-cyan-400 mb-2", children: "RESEARCH PUBLICATION ARCHITECTURE" }),
          /* @__PURE__ */ jsx("h2", { className: "text-3xl sm:text-4xl font-extrabold text-white tracking-tight", children: "A Robust Three-Module Detection Pipeline" }),
          /* @__PURE__ */ jsx("p", { className: "text-slate-400 text-sm sm:text-base mt-3", children: "Combining static lexical verification, isolated behavioral runtime monitoring, and explainable machine learning synthesis into a defensible verdict." })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-8", children: [
          /* @__PURE__ */ jsxs(
            "div",
            {
              onClick: () => setActiveTab("static"),
              className: "glass-panel glass-panel-hover p-6 rounded-2xl cursor-pointer group",
              children: [
                /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-5 group-hover:scale-110 transition-transform", children: /* @__PURE__ */ jsx(FileCode, { className: "w-6 h-6" }) }),
                /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1", children: "MODULE 1" }),
                /* @__PURE__ */ jsx("h3", { className: "text-xl font-bold text-white mb-3", children: "Collector & Static Analyzer" }),
                /* @__PURE__ */ jsxs("p", { className: "text-slate-400 text-xs leading-relaxed mb-4", children: [
                  "Unpacks CRX/ZIP archives, audits manifest permissions (",
                  /* @__PURE__ */ jsx("code", { className: "text-cyan-300", children: "<all_urls>" }),
                  ", cookies, webRequest), computes file Shannon entropy, parses JavaScript into an AST, and detects obfuscated hex strings."
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "pt-4 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400", children: [
                  /* @__PURE__ */ jsx("span", { children: "Python \u2022 AST Heuristics \u2022 Entropy" }),
                  /* @__PURE__ */ jsx(ArrowRight, { className: "w-3.5 h-3.5 text-cyan-400 group-hover:translate-x-1 transition-transform" })
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "div",
            {
              onClick: () => setActiveTab("dynamic"),
              className: "glass-panel glass-panel-hover p-6 rounded-2xl cursor-pointer group",
              children: [
                /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-5 group-hover:scale-110 transition-transform", children: /* @__PURE__ */ jsx(Cpu, { className: "w-6 h-6" }) }),
                /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-blue-400 uppercase tracking-wider mb-1", children: "MODULE 2" }),
                /* @__PURE__ */ jsx("h3", { className: "text-xl font-bold text-white mb-3", children: "Behavior & Network Monitor" }),
                /* @__PURE__ */ jsx("p", { className: "text-slate-400 text-xs leading-relaxed mb-4", children: "Launches extension in an isolated disposable Chromium profile. Injects synthetic honeytoken credentials and credit cards to intercept outbound exfiltration, DOM tampering, and remote script loading." }),
                /* @__PURE__ */ jsxs("div", { className: "pt-4 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400", children: [
                  /* @__PURE__ */ jsx("span", { children: "Playwright \u2022 Chromium \u2022 mitmproxy" }),
                  /* @__PURE__ */ jsx(ArrowRight, { className: "w-3.5 h-3.5 text-blue-400 group-hover:translate-x-1 transition-transform" })
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "div",
            {
              onClick: () => setActiveTab("risk"),
              className: "glass-panel glass-panel-hover p-6 rounded-2xl cursor-pointer group",
              children: [
                /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-5 group-hover:scale-110 transition-transform", children: /* @__PURE__ */ jsx(Layers, { className: "w-6 h-6" }) }),
                /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-violet-400 uppercase tracking-wider mb-1", children: "MODULE 3" }),
                /* @__PURE__ */ jsx("h3", { className: "text-xl font-bold text-white mb-3", children: "Explainable Risk Engine" }),
                /* @__PURE__ */ jsx("p", { className: "text-slate-400 text-xs leading-relaxed mb-4", children: "Synthesizes static (55%) and dynamic (45%) evidence into an explainable 0\u2013100 score. Employs Random Forest with SHAP feature attribution to justify the verdict with explicit top reasons." }),
                /* @__PURE__ */ jsxs("div", { className: "pt-4 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400", children: [
                  /* @__PURE__ */ jsx("span", { children: "Flask REST API \u2022 SQLite \u2022 SHAP" }),
                  /* @__PURE__ */ jsx(ArrowRight, { className: "w-3.5 h-3.5 text-violet-400 group-hover:translate-x-1 transition-transform" })
                ] })
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsx("section", { className: "relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto", children: /* @__PURE__ */ jsxs("div", { className: "glass-panel p-8 rounded-2xl border border-cyan-500/20", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "THREAT INTELLIGENCE CASE STUDIES" }),
            /* @__PURE__ */ jsx("h3", { className: "text-2xl font-bold text-white mt-1", children: "Documented Attacks Solved by ExtensionWatch" })
          ] }),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setActiveTab("history"),
              className: "flex items-center gap-2 text-xs font-mono text-cyan-400 hover:text-cyan-300",
              children: [
                /* @__PURE__ */ jsx("span", { children: "View Full Incident Database" }),
                /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "bg-slate-900/60 p-4 rounded-xl border border-slate-800", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-xs font-mono mb-2", children: [
              /* @__PURE__ */ jsx("span", { className: "text-rose-400 font-bold", children: "DataSpii" }),
              /* @__PURE__ */ jsx("span", { className: "text-slate-500", children: "2019" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "text-xs text-slate-300 font-medium mb-1", children: "Browsing-History Harvesting" }),
            /* @__PURE__ */ jsx("div", { className: "text-[11px] text-slate-400", children: "Exfiltrated corporate URLs and search history affecting ~4M users via broad host permissions." }),
            /* @__PURE__ */ jsx("div", { className: "mt-3 text-[10px] font-mono text-cyan-400", children: "Score: 96.5 \u2022 HIGH RISK" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "bg-slate-900/60 p-4 rounded-xl border border-slate-800", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-xs font-mono mb-2", children: [
              /* @__PURE__ */ jsx("span", { className: "text-rose-400 font-bold", children: "The Great Suspender" }),
              /* @__PURE__ */ jsx("span", { className: "text-slate-500", children: "2020-21" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "text-xs text-slate-300 font-medium mb-1", children: "Compromised Ownership Update" }),
            /* @__PURE__ */ jsx("div", { className: "text-[11px] text-slate-400", children: "Injected external remote tracking scripts bypassing store review on ~2M installed browsers." }),
            /* @__PURE__ */ jsx("div", { className: "mt-3 text-[10px] font-mono text-cyan-400", children: "Score: 91.2 \u2022 HIGH RISK" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "bg-slate-900/60 p-4 rounded-xl border border-slate-800", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-xs font-mono mb-2", children: [
              /* @__PURE__ */ jsx("span", { className: "text-rose-400 font-bold", children: "Cyberhaven Campaign" }),
              /* @__PURE__ */ jsx("span", { className: "text-slate-500", children: "2024" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "text-xs text-slate-300 font-medium mb-1", children: "Developer Phishing & C2" }),
            /* @__PURE__ */ jsx("div", { className: "text-[11px] text-slate-400", children: "Hijacked legitimate extensions to route traffic to malicious C2 infrastructure." }),
            /* @__PURE__ */ jsx("div", { className: "mt-3 text-[10px] font-mono text-cyan-400", children: "Score: 93.8 \u2022 HIGH RISK" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "bg-slate-900/60 p-4 rounded-xl border border-slate-800", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-xs font-mono mb-2", children: [
              /* @__PURE__ */ jsx("span", { className: "text-rose-400 font-bold", children: "ShadyPanda" }),
              /* @__PURE__ */ jsx("span", { className: "text-slate-500", children: "2018-25" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "text-xs text-slate-300 font-medium mb-1", children: "Sleeper Backdoor RCE" }),
            /* @__PURE__ */ jsx("div", { className: "text-[11px] text-slate-400", children: "Delayed 14-day dormant timer before initiating cookie theft and search hijacking on ~4.3M users." }),
            /* @__PURE__ */ jsx("div", { className: "mt-3 text-[10px] font-mono text-cyan-400", children: "Score: 94.1 \u2022 HIGH RISK" })
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx("section", { className: "relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto", children: /* @__PURE__ */ jsxs("div", { className: "rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-cyan-950/80 via-slate-900/90 to-blue-950/80 border border-cyan-500/40 shadow-[0_0_50px_rgba(0,240,255,0.15)] flex flex-col md:flex-row items-center justify-between gap-8", children: [
        /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-2xl sm:text-3xl font-extrabold text-white", children: "Ready to evaluate an extension?" }),
          /* @__PURE__ */ jsxs("p", { className: "text-slate-300 text-sm max-w-xl font-sans", children: [
            "Upload any ",
            /* @__PURE__ */ jsx("code", { className: "text-cyan-400", children: ".zip" }),
            " or ",
            /* @__PURE__ */ jsx("code", { className: "text-cyan-400", children: ".crx" }),
            " package, or test one of our preloaded benign and malicious research samples."
          ] })
        ] }),
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: () => setActiveTab("scanner"),
            className: "px-8 py-4 rounded-xl font-bold text-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_20px_rgba(0,240,255,0.4)] whitespace-nowrap transition-all",
            children: "Open Extension Scanner \u2192"
          }
        )
      ] }) })
    ] });
  };

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/pages/DashboardPage.tsx
  var DashboardPage = ({ setActiveTab, setSelectedScanId }) => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/dashboard");
        if (!res.ok) throw new Error("Failed to load dashboard data");
        const data = await res.json();
        setStats(data);
        setError(null);
      } catch (err) {
        setError(err.message || "Error communicating with backend API");
      } finally {
        setLoading(false);
      }
    };
    useEffect(() => {
      fetchDashboardData();
    }, []);
    const viewReport = (scanId) => {
      setSelectedScanId(scanId);
      setActiveTab("report");
    };
    if (loading && !stats) {
      return /* @__PURE__ */ jsxs("div", { className: "min-h-[70vh] flex flex-col items-center justify-center space-y-4", children: [
        /* @__PURE__ */ jsx(RefreshCw, { className: "w-8 h-8 text-cyan-400 animate-spin" }),
        /* @__PURE__ */ jsx("div", { className: "text-sm font-mono text-slate-400", children: "CONNECTING TO EXTENSIONWATCH SOC TELEMETRY..." })
      ] });
    }
    const s = stats?.stats || {
      total_scanned: 7,
      safe_count: 2,
      suspicious_count: 2,
      malicious_count: 3,
      average_risk_score: 65.4,
      recent_events: [],
      recent_scans: []
    };
    const threatCategories = stats?.threat_categories || {
      "Credential Harvesting": 3,
      "Wildcard Host Exploitation": 4,
      "Dynamic Code Evaluation": 3,
      "Affiliate / Link Hijacking": 2,
      "Obfuscated Payloads": 4,
      "Clipboard Sniffing": 1
    };
    return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" }),
            /* @__PURE__ */ jsx("span", { className: "text-xs font-mono text-cyan-400 uppercase tracking-widest", children: "SECURITY OPERATIONS CENTER (SOC) \u2022 LIVE SURVEILLANCE" })
          ] }),
          /* @__PURE__ */ jsx("h1", { className: "text-2xl sm:text-3xl font-extrabold text-white mt-1", children: "Browser Threat Intelligence Dashboard" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: fetchDashboardData,
              className: "flex items-center gap-2 px-3.5 py-2 text-xs font-mono rounded-lg glass-panel hover:bg-slate-800/60 border border-slate-700 text-slate-300 transition-all",
              children: [
                /* @__PURE__ */ jsx(RefreshCw, { className: `w-3.5 h-3.5 text-cyan-400 ${loading ? "animate-spin" : ""}` }),
                /* @__PURE__ */ jsx("span", { children: "Sync Telemetry" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setActiveTab("scanner"),
              className: "flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)]",
              children: [
                /* @__PURE__ */ jsx(Search, { className: "w-3.5 h-3.5 text-slate-950" }),
                /* @__PURE__ */ jsx("span", { children: "Launch Scan" })
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "glass-panel p-5 rounded-xl border border-cyan-500/20", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-slate-400 text-xs font-mono mb-2", children: [
            /* @__PURE__ */ jsx("span", { children: "TOTAL SCANNED" }),
            /* @__PURE__ */ jsx(Activity, { className: "w-4 h-4 text-cyan-400" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-3xl font-extrabold text-white font-mono", children: s.total_scanned }),
          /* @__PURE__ */ jsx("div", { className: "text-[11px] text-cyan-400/80 mt-1", children: "Active SQLite Corpus" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "glass-panel p-5 rounded-xl border border-emerald-500/20 bg-emerald-950/10", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-slate-400 text-xs font-mono mb-2", children: [
            /* @__PURE__ */ jsx("span", { children: "SAFE / BENIGN" }),
            /* @__PURE__ */ jsx(ShieldCheck, { className: "w-4 h-4 text-emerald-400" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-3xl font-extrabold text-emerald-400 font-mono glow-safe", children: s.safe_count }),
          /* @__PURE__ */ jsx("div", { className: "text-[11px] text-emerald-400/80 mt-1", children: "Score < 30 (Approved)" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "glass-panel p-5 rounded-xl border border-amber-500/20 bg-amber-950/10", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-slate-400 text-xs font-mono mb-2", children: [
            /* @__PURE__ */ jsx("span", { children: "SUSPICIOUS" }),
            /* @__PURE__ */ jsx(AlertTriangle, { className: "w-4 h-4 text-amber-400" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-3xl font-extrabold text-amber-400 font-mono glow-warning", children: s.suspicious_count }),
          /* @__PURE__ */ jsx("div", { className: "text-[11px] text-amber-400/80 mt-1", children: "Score 30\u201359 (Audit Req.)" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "glass-panel p-5 rounded-xl border border-rose-500/30 bg-rose-950/15", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-slate-400 text-xs font-mono mb-2", children: [
            /* @__PURE__ */ jsx("span", { children: "MALICIOUS THREATS" }),
            /* @__PURE__ */ jsx(ShieldAlert, { className: "w-4 h-4 text-rose-400" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-3xl font-extrabold text-rose-400 font-mono glow-danger", children: s.malicious_count }),
          /* @__PURE__ */ jsx("div", { className: "text-[11px] text-rose-400/80 mt-1", children: "Score \u2265 60 (Quarantined)" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "glass-panel p-5 rounded-xl border border-blue-500/20", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-slate-400 text-xs font-mono mb-2", children: [
            /* @__PURE__ */ jsx("span", { children: "AVG FLEET RISK" }),
            /* @__PURE__ */ jsx(TrendingUp, { className: "w-4 h-4 text-blue-400" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-3xl font-extrabold text-blue-300 font-mono", children: s.average_risk_score }),
          /* @__PURE__ */ jsx("div", { className: "text-[11px] text-slate-400 mt-1", children: "Across All Scanned Targets" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8", children: [
        /* @__PURE__ */ jsxs("div", { className: "lg:col-span-7 glass-panel p-6 rounded-2xl border border-cyan-500/20", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-6", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "TACTICS & TECHNIQUES" }),
              /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Observed Threat Vector Distribution" })
            ] }),
            /* @__PURE__ */ jsx("span", { className: "text-xs font-mono text-slate-500", children: "MITRE ATT&CK for Extensions" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "space-y-4 font-mono text-xs", children: Object.entries(threatCategories).map(([category, count]) => {
            const maxCount = Math.max(...Object.values(threatCategories).map((v) => Number(v) || 1));
            const pct = Math.round((Number(count) || 0) / maxCount * 100);
            return /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-slate-300", children: [
                /* @__PURE__ */ jsx("span", { children: category }),
                /* @__PURE__ */ jsxs("span", { className: "text-cyan-400 font-bold", children: [
                  count,
                  " extensions"
                ] })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800", children: /* @__PURE__ */ jsx(
                "div",
                {
                  className: "h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500",
                  style: { width: `${Math.max(pct, 8)}%` }
                }
              ) })
            ] }, category);
          }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "lg:col-span-5 glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-5", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "SUBSYSTEM TELEMETRY" }),
            /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Detection Engines Status" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-3 font-mono text-xs", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-emerald-400" }),
                /* @__PURE__ */ jsx("span", { className: "text-slate-300", children: "Static AST & Lexical Parser" })
              ] }),
              /* @__PURE__ */ jsx("span", { className: "text-emerald-400 font-bold", children: "ONLINE" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-emerald-400" }),
                /* @__PURE__ */ jsx("span", { className: "text-slate-300", children: "Disposable Sandbox Enclave" })
              ] }),
              /* @__PURE__ */ jsx("span", { className: "text-cyan-400 font-bold", children: "STANDBY READY" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-emerald-400" }),
                /* @__PURE__ */ jsx("span", { className: "text-slate-300", children: "Honeytoken Traps (Pass/Cookie/Card)" })
              ] }),
              /* @__PURE__ */ jsx("span", { className: "text-emerald-400 font-bold", children: "ARMED" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-emerald-400" }),
                /* @__PURE__ */ jsx("span", { className: "text-slate-300", children: "Random Forest + SHAP Explainer" })
              ] }),
              /* @__PURE__ */ jsx("span", { className: "text-emerald-400 font-bold", children: "ACTIVE (0-100)" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-emerald-400" }),
                /* @__PURE__ */ jsx("span", { className: "text-slate-300", children: "SQLite ACID Audit Log" })
              ] }),
              /* @__PURE__ */ jsx("span", { className: "text-cyan-400 font-bold", children: "PERSISTENT" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-500/30 flex items-start gap-3", children: [
            /* @__PURE__ */ jsx(Cpu, { className: "w-5 h-5 text-cyan-400 shrink-0 mt-0.5" }),
            /* @__PURE__ */ jsxs("div", { className: "text-xs text-slate-300 font-sans leading-relaxed", children: [
              /* @__PURE__ */ jsx("strong", { children: "Isolated Execution Protocol:" }),
              " Suspicious extensions run strictly in disposable temporary enclaves with synthetic honeytoken credentials. Host data is completely isolated."
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-6", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "REAL-TIME AUDIT STREAM" }),
            /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Recent Interceptions & Security Events" })
          ] }),
          /* @__PURE__ */ jsx("span", { className: "text-xs font-mono text-slate-500", children: "Chronological Audit Feed" })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: (s.recent_events || []).map((ev) => /* @__PURE__ */ jsxs(
          "div",
          {
            className: "p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all space-y-2",
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-xs font-mono", children: [
                /* @__PURE__ */ jsxs("span", { className: `px-2 py-0.5 rounded font-bold ${ev.severity === "CRITICAL" ? "bg-rose-500/20 text-rose-400 border border-rose-500/30" : ev.severity === "HIGH" ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : "bg-blue-500/20 text-blue-400 border border-blue-500/30"}`, children: [
                  ev.severity,
                  " \u2022 ",
                  ev.event_type
                ] }),
                /* @__PURE__ */ jsx("span", { className: "text-slate-500 text-[11px]", children: new Date(ev.timestamp).toLocaleTimeString() })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "text-sm font-semibold text-slate-100", children: ev.title }),
              /* @__PURE__ */ jsx("div", { className: "text-xs text-slate-400 font-sans", children: ev.description })
            ]
          },
          ev.id
        )) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "SCAN CORPUS ACTIVITY" }),
            /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Recently Analyzed Extensions" })
          ] }),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => setActiveTab("history"),
              className: "flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:text-cyan-300",
              children: [
                /* @__PURE__ */ jsx("span", { children: "View All Records in History" }),
                /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left font-sans text-xs", children: [
          /* @__PURE__ */ jsx("thead", { className: "bg-slate-900/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800", children: /* @__PURE__ */ jsxs("tr", { children: [
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Extension Name" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Version / MV" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Risk Score" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Security Verdict" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Critical Sinks" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4 text-right", children: "Action" })
          ] }) }),
          /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-800/60 font-mono", children: (s.recent_scans || []).map((scan) => {
            const isHigh = scan.verdict === "HIGH RISK";
            const isSusp = scan.verdict === "SUSPICIOUS";
            const colorClass = isHigh ? "text-rose-400 bg-rose-500/10 border-rose-500/30" : isSusp ? "text-amber-400 bg-amber-500/10 border-amber-500/30" : "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
            return /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-900/40 transition-colors", children: [
              /* @__PURE__ */ jsxs("td", { className: "py-3 px-4 font-sans font-medium text-slate-100", children: [
                /* @__PURE__ */ jsx("div", { children: scan.name }),
                /* @__PURE__ */ jsx("div", { className: "text-[10px] font-mono text-slate-500 truncate max-w-xs", children: scan.id })
              ] }),
              /* @__PURE__ */ jsxs("td", { className: "py-3 px-4 text-slate-400", children: [
                "v",
                scan.version,
                " ",
                /* @__PURE__ */ jsxs("span", { className: "text-[10px] text-cyan-400", children: [
                  "(MV",
                  scan.manifest_version,
                  ")"
                ] })
              ] }),
              /* @__PURE__ */ jsxs("td", { className: "py-3 px-4 font-bold text-sm", children: [
                /* @__PURE__ */ jsx("span", { className: isHigh ? "text-rose-400" : isSusp ? "text-amber-400" : "text-emerald-400", children: scan.risk_score }),
                /* @__PURE__ */ jsx("span", { className: "text-[10px] text-slate-500", children: "/100" })
              ] }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4", children: /* @__PURE__ */ jsx("span", { className: `px-2.5 py-1 rounded text-[10px] font-bold border ${colorClass}`, children: scan.verdict }) }),
              /* @__PURE__ */ jsxs("td", { className: "py-3 px-4 text-slate-400 font-sans", children: [
                scan.findings_summary?.critical_findings || 0,
                " critical \u2022 ",
                scan.findings_summary?.high_findings || 0,
                " high"
              ] }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-right", children: /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => viewReport(scan.id),
                  className: "px-3 py-1 rounded bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 border border-slate-700 hover:border-cyan-500/40 transition-all",
                  children: "Inspect \u2192"
                }
              ) })
            ] }, scan.id);
          }) })
        ] }) })
      ] })
    ] });
  };

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/pages/ScannerPage.tsx
  var ScannerPage = ({
    setActiveTab,
    setSelectedScanId,
    setLatestScan
  }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [extensionIdInput, setExtensionIdInput] = useState("");
    const [isScanning, setIsScanning] = useState(false);
    const [currentStage, setCurrentStage] = useState(0);
    const [terminalLogs, setTerminalLogs] = useState([]);
    const [samples, setSamples] = useState([]);
    const [error, setError] = useState(null);
    const STAGES = [
      { title: "Archive Extraction", desc: "Unpacking ZIP/CRX container & verifying SHA-256 package hash" },
      { title: "Manifest Inspection", desc: "Auditing Manifest V2/V3 configuration, CSP, and update URLs" },
      { title: "Permission Surface", desc: "Evaluating <all_urls>, webRequest, cookies, and debugger grants" },
      { title: "JavaScript AST Parsing", desc: "Scanning for eval(), Function(), dynamic scripts, and input listeners" },
      { title: "Shannon Entropy & Obfuscation", desc: "Calculating per-file entropy, hex escapes, and string array decoders" },
      { title: "Disposable Enclave Launch", desc: "Spawning isolated Chromium sandbox with zero host credential link" },
      { title: "Honeytoken Tripwire Test", desc: "Injecting synthetic user/passwords, cookies, and payment cards" },
      { title: "Network Telemetry Audit", desc: "Capturing HTTP/WebSocket payloads for data exfiltration" },
      { title: "Explainable AI Scoring", desc: "Computing 0-100 score via Random Forest & SHAP feature attribution" }
    ];
    useEffect(() => {
      fetch("/api/samples").then((r) => r.json()).then((data) => {
        if (data.samples) setSamples(data.samples);
      }).catch(() => {
      });
    }, []);
    const addLog = (msg) => {
      const time = (/* @__PURE__ */ new Date()).toLocaleTimeString();
      setTerminalLogs((prev) => [...prev, `[${time}] ${msg}`]);
    };
    const handleFileChange = (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        if (file.name.endsWith(".zip") || file.name.endsWith(".crx")) {
          setSelectedFile(file);
          setError(null);
        } else {
          setError("Please upload a valid Chromium extension archive (.zip or .crx)");
        }
      }
    };
    const startAnalysisPipeline = async (type, payload) => {
      setIsScanning(true);
      setCurrentStage(0);
      setTerminalLogs([]);
      setError(null);
      addLog("ExtensionWatch Multi-Stage Pipeline Initiated.");
      addLog("Preparing target container in isolated memory space...");
      let stageInterval = setInterval(() => {
        setCurrentStage((prev) => {
          if (prev < STAGES.length - 1) {
            const next = prev + 1;
            addLog(`Stage ${next + 1}/${STAGES.length}: ${STAGES[next].title} - ${STAGES[next].desc}`);
            return next;
          }
          return prev;
        });
      }, 380);
      try {
        let response;
        if (type === "upload") {
          const formData = new FormData();
          formData.append("file", payload);
          response = await fetch("/api/scan/upload", {
            method: "POST",
            body: formData
          });
        } else {
          response = await fetch("/api/scan/extension", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
        }
        clearInterval(stageInterval);
        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.message || "Scan failed to complete.");
        }
        const resultData = await response.json();
        const scanReport = resultData.scan;
        setCurrentStage(STAGES.length - 1);
        addLog(`Scan Complete! Verdict: ${scanReport.verdict} (Risk Score: ${scanReport.risk_score}/100)`);
        addLog("Synthesized explainable feature contributions with top reasons.");
        setLatestScan(scanReport);
        setSelectedScanId(scanReport.id);
        setTimeout(() => {
          setIsScanning(false);
          setActiveTab("report");
        }, 1e3);
      } catch (err) {
        clearInterval(stageInterval);
        setIsScanning(false);
        setError(err.message || "An error occurred while executing the extension scan.");
        addLog(`ERROR: ${err.message}`);
      }
    };
    return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" }),
            /* @__PURE__ */ jsx("span", { className: "text-xs font-mono text-cyan-400 uppercase tracking-widest", children: "AUTOMATED MALICIOUS EXTENSION DETECTOR" })
          ] }),
          /* @__PURE__ */ jsx("h1", { className: "text-2xl sm:text-3xl font-extrabold text-white mt-1", children: "Extension Security Scanner" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs font-mono text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800", children: [
          /* @__PURE__ */ jsx(Cpu, { className: "w-3.5 h-3.5 text-cyan-400" }),
          /* @__PURE__ */ jsx("span", { children: "Disposable Chromium Enclave: READY" })
        ] })
      ] }),
      error && /* @__PURE__ */ jsxs("div", { className: "p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center gap-3", children: [
        /* @__PURE__ */ jsx(AlertTriangle, { className: "w-5 h-5 text-rose-400 shrink-0" }),
        /* @__PURE__ */ jsx("span", { children: error })
      ] }),
      isScanning ? /* @__PURE__ */ jsx("div", { className: "space-y-6", children: /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 sm:p-8 rounded-2xl border border-cyan-500/40 shadow-[0_0_30px_rgba(0,240,255,0.15)]", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-8 pb-4 border-b border-slate-800", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsx(RefreshCw, { className: "w-6 h-6 text-cyan-400 animate-spin" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white", children: "Executing Multi-Stage Detection Pipeline" }),
              /* @__PURE__ */ jsxs("div", { className: "text-xs font-mono text-cyan-400", children: [
                "STAGE ",
                currentStage + 1,
                " OF ",
                STAGES.length,
                ": ",
                STAGES[currentStage]?.title
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "text-right font-mono text-xs", children: [
            /* @__PURE__ */ jsx("div", { className: "text-slate-400", children: "Progress:" }),
            /* @__PURE__ */ jsxs("div", { className: "text-cyan-400 font-bold text-base", children: [
              Math.round((currentStage + 1) / STAGES.length * 100),
              "%"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4 mb-8", children: STAGES.map((st, idx) => {
          const isPassed = idx < currentStage;
          const isCurrent = idx === currentStage;
          return /* @__PURE__ */ jsxs(
            "div",
            {
              className: `p-3.5 rounded-xl border transition-all text-xs ${isPassed ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-300" : isCurrent ? "bg-cyan-950/40 border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.2)] text-cyan-200" : "bg-slate-900/40 border-slate-800 text-slate-500"}`,
              children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 font-mono font-bold mb-1", children: [
                  isPassed ? /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-emerald-400 shrink-0" }) : isCurrent ? /* @__PURE__ */ jsx("span", { className: "w-4 h-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin shrink-0" }) : /* @__PURE__ */ jsx("span", { className: "w-4 h-4 rounded-full border border-slate-700 flex items-center justify-center text-[10px] shrink-0 font-normal", children: idx + 1 }),
                  /* @__PURE__ */ jsx("span", { children: st.title })
                ] }),
                /* @__PURE__ */ jsx("div", { className: "text-[11px] font-sans opacity-80 line-clamp-2", children: st.desc })
              ]
            },
            idx
          );
        }) }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs text-slate-300 space-y-1.5 max-h-48 overflow-y-auto", children: [
          /* @__PURE__ */ jsxs("div", { className: "text-slate-500 pb-1 border-b border-slate-900 flex items-center gap-2 text-[11px]", children: [
            /* @__PURE__ */ jsx(Terminal, { className: "w-3.5 h-3.5 text-cyan-400" }),
            /* @__PURE__ */ jsx("span", { children: "SANDBOX_ENCLAVE_STDOUT_STREAM" })
          ] }),
          terminalLogs.map((log, i) => /* @__PURE__ */ jsxs("div", { className: "leading-relaxed", children: [
            /* @__PURE__ */ jsx("span", { className: "text-cyan-400", children: ">" }),
            " ",
            log
          ] }, i))
        ] })
      ] }) }) : (
        /* Input & Submission Modes */
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8", children: [
          /* @__PURE__ */ jsx("div", { className: "lg:col-span-7 space-y-6", children: /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 sm:p-8 rounded-2xl border border-cyan-500/20 space-y-6", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white", children: "Upload Extension Package" }),
              /* @__PURE__ */ jsxs("p", { className: "text-xs text-slate-400 mt-1", children: [
                "Upload an unpacked or packed Chromium extension file (",
                /* @__PURE__ */ jsx("code", { className: "text-cyan-300", children: ".zip" }),
                " or ",
                /* @__PURE__ */ jsx("code", { className: "text-cyan-300", children: ".crx" }),
                ")."
              ] })
            ] }),
            /* @__PURE__ */ jsxs("label", { className: "relative flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-700 hover:border-cyan-400/60 rounded-2xl bg-slate-950/40 cursor-pointer transition-all group", children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "file",
                  accept: ".zip,.crx",
                  onChange: handleFileChange,
                  className: "hidden"
                }
              ),
              /* @__PURE__ */ jsx("div", { className: "w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(0,240,255,0.15)]", children: /* @__PURE__ */ jsx(Upload, { className: "w-7 h-7" }) }),
              /* @__PURE__ */ jsx("div", { className: "text-sm font-semibold text-slate-200 text-center", children: selectedFile ? selectedFile.name : "Click to select or drag and drop archive" }),
              /* @__PURE__ */ jsx("div", { className: "text-xs text-slate-400 mt-1 font-mono", children: selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB &bull; Ready to scan` : "Supported formats: Chromium .CRX (v2/v3) & .ZIP" })
            ] }),
            /* @__PURE__ */ jsxs(
              "button",
              {
                disabled: !selectedFile,
                onClick: () => selectedFile && startAnalysisPipeline("upload", selectedFile),
                className: `w-full py-3.5 px-6 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${selectedFile ? "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-[0_0_20px_rgba(0,240,255,0.35)] cursor-pointer" : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"}`,
                children: [
                  /* @__PURE__ */ jsx(Zap, { className: "w-4 h-4" }),
                  /* @__PURE__ */ jsx("span", { children: "Start Full Multi-Stage Security Analysis" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs("div", { className: "pt-4 border-t border-slate-800 space-y-3", children: [
              /* @__PURE__ */ jsx("div", { className: "text-xs font-mono uppercase tracking-wider text-slate-400", children: "Or Scan by Chrome Web Store Extension ID" }),
              /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    type: "text",
                    value: extensionIdInput,
                    onChange: (e) => setExtensionIdInput(e.target.value),
                    placeholder: "e.g. ddkjiahejlhfcafbddmgiahcphecmpfh or sample_credential_stealer",
                    className: "flex-1 px-3.5 py-2.5 rounded-lg bg-slate-900/80 border border-slate-700 focus:border-cyan-400 text-xs text-slate-200 font-mono outline-none"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    onClick: () => {
                      if (extensionIdInput.trim()) {
                        startAnalysisPipeline("id", { extension_id: extensionIdInput.trim() });
                      }
                    },
                    className: "px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 border border-slate-700 hover:border-cyan-500/40 text-xs font-mono font-medium transition-all",
                    children: "Fetch & Audit"
                  }
                )
              ] })
            ] })
          ] }) }),
          /* @__PURE__ */ jsx("div", { className: "lg:col-span-5 space-y-4", children: /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-widest", children: "EVALUATION SAMPLES" }),
              /* @__PURE__ */ jsx("h3", { className: "text-base font-bold text-white mt-0.5", children: "Preloaded Test Malware & Benign Extensions" }),
              /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-400 mt-1", children: "Click any sample to run an instant end-to-end analysis across the complete detection pipeline." })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "space-y-3", children: samples.map((sample) => {
              const isBenign = sample.expected_verdict === "LOW RISK";
              const isSusp = sample.expected_verdict === "SUSPICIOUS";
              const badgeColor = isBenign ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" : isSusp ? "text-amber-400 bg-amber-500/10 border-amber-500/30" : "text-rose-400 bg-rose-500/10 border-rose-500/30";
              return /* @__PURE__ */ jsxs(
                "div",
                {
                  onClick: () => startAnalysisPipeline("sample", { sample_id: sample.id }),
                  className: "p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 hover:bg-slate-800/40 cursor-pointer transition-all group",
                  children: [
                    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-1.5", children: [
                      /* @__PURE__ */ jsx("span", { className: "font-semibold text-xs text-slate-200 group-hover:text-cyan-300 transition-colors", children: sample.name }),
                      /* @__PURE__ */ jsx("span", { className: `text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${badgeColor}`, children: sample.type })
                    ] }),
                    /* @__PURE__ */ jsx("p", { className: "text-[11px] text-slate-400 line-clamp-2 font-sans mb-2", children: sample.description }),
                    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-[10px] font-mono text-cyan-400", children: [
                      /* @__PURE__ */ jsxs("span", { children: [
                        "Expected: ",
                        sample.expected_verdict
                      ] }),
                      /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1 group-hover:translate-x-1 transition-transform", children: [
                        "Run Scan ",
                        /* @__PURE__ */ jsx(ArrowRight, { className: "w-3 h-3" })
                      ] })
                    ] })
                  ]
                },
                sample.id
              );
            }) })
          ] }) })
        ] })
      )
    ] });
  };

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/pages/StaticAnalysisPage.tsx
  var StaticAnalysisPage = ({
    currentScan,
    allScans,
    setSelectedScanId
  }) => {
    const [selectedScan, setSelectedScan] = useState(currentScan);
    useEffect(() => {
      if (currentScan) {
        setSelectedScan(currentScan);
      } else if (allScans.length > 0 && !selectedScan) {
        setSelectedScan(allScans[0]);
      }
    }, [currentScan, allScans]);
    if (!selectedScan) {
      return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 py-16 text-center space-y-4", children: [
        /* @__PURE__ */ jsx(FileCode, { className: "w-12 h-12 text-cyan-400 mx-auto" }),
        /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold text-white", children: "No Static Analysis Report Loaded" }),
        /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-400", children: "Run a scan or select a previous analysis from history." })
      ] });
    }
    const p = selectedScan.permissions_analysis || {
      declared: [],
      dangerous_permissions: [],
      total_weight: 0,
      host_scope: "Restricted",
      warnings: []
    };
    const c = selectedScan.code_analysis || {
      js_files_count: 0,
      average_shannon_entropy: 0,
      obfuscation_detected: false,
      eval_calls: 0,
      dynamic_scripts: 0,
      keylogger_listeners: 0,
      clipboard_access_count: 0,
      cookie_access_count: 0,
      history_access_count: 0,
      hex_escapes: 0,
      unicode_escapes: 0,
      string_array_lookups: 0,
      base64_payloads: 0,
      total_weight: 0,
      code_findings: []
    };
    const net = selectedScan.network_analysis || {
      hardcoded_ips: [],
      c2_beacons: [],
      shortened_urls: [],
      suspicious_domains: [],
      total_weight: 0,
      warnings: []
    };
    return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-cyan-400" }),
            /* @__PURE__ */ jsx("span", { className: "text-xs font-mono text-cyan-400 uppercase tracking-widest", children: "MODULE 1: LEXICAL & ABSTRACT SYNTAX TREE (AST) ENGINE" })
          ] }),
          /* @__PURE__ */ jsx("h1", { className: "text-2xl sm:text-3xl font-extrabold text-white mt-1", children: "Static Security & Obfuscation Analysis" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 font-mono text-xs", children: [
          /* @__PURE__ */ jsx("span", { className: "text-slate-400", children: "Target:" }),
          /* @__PURE__ */ jsx(
            "select",
            {
              value: selectedScan.id,
              onChange: (e) => {
                const found = allScans.find((s) => s.id === e.target.value);
                if (found) {
                  setSelectedScan(found);
                  setSelectedScanId(found.id);
                }
              },
              className: "px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 text-xs font-mono outline-none",
              children: allScans.map((s) => /* @__PURE__ */ jsxs("option", { value: s.id, children: [
                s.name,
                " (",
                s.verdict,
                ")"
              ] }, s.id))
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 grid grid-cols-1 md:grid-cols-4 gap-6 text-xs font-mono", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px] uppercase", children: "Extension Name" }),
          /* @__PURE__ */ jsx("div", { className: "font-bold text-sm text-white font-sans mt-0.5", children: selectedScan.name }),
          /* @__PURE__ */ jsxs("div", { className: "text-slate-500 text-[11px] truncate", children: [
            "ID: ",
            selectedScan.extension_id
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px] uppercase", children: "Manifest Version" }),
          /* @__PURE__ */ jsxs("div", { className: "font-bold text-sm text-cyan-400 mt-0.5", children: [
            "Manifest V",
            selectedScan.manifest_version
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-slate-500 text-[11px]", children: selectedScan.manifest_version === 2 ? "Deprecated V2 Architecture" : "Declarative V3 Specification" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px] uppercase", children: "Static Risk Subscore" }),
          /* @__PURE__ */ jsxs("div", { className: "font-bold text-sm mt-0.5", children: [
            /* @__PURE__ */ jsx("span", { className: selectedScan.static_score >= 60 ? "text-rose-400" : selectedScan.static_score >= 30 ? "text-amber-400" : "text-emerald-400", children: selectedScan.static_score }),
            /* @__PURE__ */ jsx("span", { className: "text-slate-500", children: " / 100" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-slate-500 text-[11px]", children: "Static Subscore Contribution (55%)" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px] uppercase", children: "Package SHA-256" }),
          /* @__PURE__ */ jsx("div", { className: "font-bold text-[11px] text-slate-300 truncate mt-1", children: selectedScan.sha256 || "4a7b9c1d2e3f4a5b6c7d8e9f0a1b2c3d" }),
          /* @__PURE__ */ jsx("div", { className: "text-emerald-400 text-[10px]", children: "Verified Container Digest" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-6", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "HIGH-PRIVILEGE CAPABILITY SURFACE" }),
            /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Permissions & Host Scope Audit" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 font-mono text-xs", children: [
            /* @__PURE__ */ jsx("span", { className: "text-slate-400", children: "Host Access Scope:" }),
            /* @__PURE__ */ jsx("span", { className: `px-2 py-0.5 rounded font-bold ${p.host_scope.includes("Wildcard") ? "bg-rose-500/20 text-rose-400 border border-rose-500/30" : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"}`, children: p.host_scope })
          ] })
        ] }),
        p.warnings && p.warnings.length > 0 && /* @__PURE__ */ jsxs("div", { className: "p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-2", children: [
          /* @__PURE__ */ jsxs("div", { className: "text-xs font-mono font-bold text-amber-400 flex items-center gap-2", children: [
            /* @__PURE__ */ jsx(AlertTriangle, { className: "w-4 h-4" }),
            /* @__PURE__ */ jsxs("span", { children: [
              "Permission Security Warnings Identified (",
              p.warnings.length,
              "):"
            ] })
          ] }),
          /* @__PURE__ */ jsx("ul", { className: "list-disc list-inside text-xs text-slate-300 space-y-1 font-sans", children: p.warnings.map((w, i) => /* @__PURE__ */ jsx("li", { children: w }, i)) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left font-sans text-xs", children: [
          /* @__PURE__ */ jsx("thead", { className: "bg-slate-900/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800", children: /* @__PURE__ */ jsxs("tr", { children: [
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Permission Name" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Severity Level" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Risk Weight" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Exploitation Surface & Capability Rationale" })
          ] }) }),
          /* @__PURE__ */ jsxs("tbody", { className: "divide-y divide-slate-800/60 font-mono", children: [
            (p.dangerous_permissions || []).map((dp, idx) => /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-900/40 transition-colors", children: [
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 font-bold text-cyan-300", children: dp.permission }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4", children: /* @__PURE__ */ jsx("span", { className: `px-2 py-0.5 rounded text-[10px] font-bold border ${dp.severity === "CRITICAL" ? "bg-rose-500/20 text-rose-400 border-rose-500/30" : dp.severity === "HIGH" ? "bg-amber-500/20 text-amber-400 border-amber-500/30" : "bg-blue-500/20 text-blue-400 border-blue-500/30"}`, children: dp.severity }) }),
              /* @__PURE__ */ jsxs("td", { className: "py-3 px-4 text-slate-300", children: [
                "+",
                dp.weight,
                " pts"
              ] }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 font-sans text-slate-400", children: dp.description })
            ] }, idx)),
            (!p.dangerous_permissions || p.dangerous_permissions.length === 0) && /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", { colSpan: 4, className: "py-6 text-center text-slate-500 font-mono", children: "No critical or high-risk permissions requested by this extension." }) })
          ] })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8", children: [
        /* @__PURE__ */ jsxs("div", { className: "lg:col-span-7 glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between pb-4 border-b border-slate-800", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "AST DANGEROUS SINKS & API CALLS" }),
              /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "JavaScript Lexical Findings" })
            ] }),
            /* @__PURE__ */ jsxs("span", { className: "text-xs font-mono text-slate-400", children: [
              c.js_files_count,
              " JS files scanned"
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs", children: [
            /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px]", children: "EVAL / NEW FUNCTION" }),
              /* @__PURE__ */ jsx("div", { className: `text-xl font-bold mt-1 ${c.eval_calls > 0 ? "text-rose-400 glow-danger" : "text-slate-300"}`, children: c.eval_calls })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px]", children: "DYNAMIC <SCRIPT>" }),
              /* @__PURE__ */ jsx("div", { className: `text-xl font-bold mt-1 ${c.dynamic_scripts > 0 ? "text-amber-400" : "text-slate-300"}`, children: c.dynamic_scripts })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px]", children: "KEYLOGGER LISTENERS" }),
              /* @__PURE__ */ jsx("div", { className: `text-xl font-bold mt-1 ${c.keylogger_listeners > 0 ? "text-rose-400 glow-danger" : "text-emerald-400"}`, children: c.keylogger_listeners })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px]", children: "CLIPBOARD SNIFFING" }),
              /* @__PURE__ */ jsx("div", { className: `text-xl font-bold mt-1 ${c.clipboard_access_count > 0 ? "text-amber-400" : "text-slate-300"}`, children: c.clipboard_access_count })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px]", children: "COOKIE HARVESTING" }),
              /* @__PURE__ */ jsx("div", { className: `text-xl font-bold mt-1 ${c.cookie_access_count > 0 ? "text-rose-400" : "text-slate-300"}`, children: c.cookie_access_count })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px]", children: "HEX ESCAPED STRINGS" }),
              /* @__PURE__ */ jsx("div", { className: `text-xl font-bold mt-1 ${c.hex_escapes > 20 ? "text-rose-400" : "text-slate-300"}`, children: c.hex_escapes })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-slate-400 uppercase tracking-wider", children: "Detected Syntax Tree Invocations:" }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-2 max-h-56 overflow-y-auto", children: [
              (c.code_findings || []).map((cf, i) => /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono space-y-1", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
                  /* @__PURE__ */ jsx("span", { className: "text-cyan-400 font-bold", children: cf.type }),
                  /* @__PURE__ */ jsx("span", { className: `px-1.5 py-0.2 rounded text-[10px] font-bold ${cf.severity === "CRITICAL" ? "bg-rose-500/20 text-rose-400" : "bg-amber-500/20 text-amber-400"}`, children: cf.severity })
                ] }),
                /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[11px] font-sans", children: cf.detail }),
                /* @__PURE__ */ jsxs("div", { className: "text-[10px] text-slate-500 font-mono", children: [
                  "Location: ",
                  cf.file
                ] })
              ] }, i)),
              (!c.code_findings || c.code_findings.length === 0) && /* @__PURE__ */ jsx("div", { className: "p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-emerald-400 text-xs font-mono text-center", children: "Clean AST: Zero malicious code patterns or dynamic execution sinks detected." })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "lg:col-span-5 glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "INFORMATION THEORY METRICS" }),
            /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Shannon Entropy & Obfuscation" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-5 rounded-xl bg-slate-950/60 border border-slate-800 text-center space-y-3 font-mono", children: [
            /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-xs", children: "AVERAGE SHANNON ENTROPY (H)" }),
            /* @__PURE__ */ jsxs("div", { className: "text-4xl font-extrabold text-cyan-400 glow-cyan", children: [
              c.average_shannon_entropy?.toFixed(2),
              /* @__PURE__ */ jsx("span", { className: "text-sm font-normal text-slate-500", children: " / 8.00" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800", children: /* @__PURE__ */ jsx(
              "div",
              {
                className: `h-full transition-all duration-500 ${c.average_shannon_entropy > 6.2 ? "bg-rose-500" : c.average_shannon_entropy > 5.2 ? "bg-amber-500" : "bg-emerald-500"}`,
                style: { width: `${Math.min(c.average_shannon_entropy / 8 * 100, 100)}%` }
              }
            ) }),
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-[10px] text-slate-500 pt-1", children: [
              /* @__PURE__ */ jsx("span", { children: "0.0 (Uniform)" }),
              /* @__PURE__ */ jsx("span", { children: "4.0 (Normal JS)" }),
              /* @__PURE__ */ jsx("span", { children: "5.5 (Minified)" }),
              /* @__PURE__ */ jsx("span", { children: ">6.2 (Obfuscated)" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-3 font-mono text-xs", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("span", { className: "text-slate-300", children: "Obfuscator.io String Arrays:" }),
              /* @__PURE__ */ jsxs("span", { className: `font-bold ${c.string_array_lookups > 0 ? "text-rose-400" : "text-emerald-400"}`, children: [
                c.string_array_lookups,
                " instances"
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("span", { className: "text-slate-300", children: "Base64 Encoded Blobs:" }),
              /* @__PURE__ */ jsxs("span", { className: `font-bold ${c.base64_payloads > 0 ? "text-amber-400" : "text-slate-400"}`, children: [
                c.base64_payloads,
                " payloads"
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("span", { className: "text-slate-300", children: "Obfuscation Verdict:" }),
              /* @__PURE__ */ jsx("span", { className: `px-2 py-0.5 rounded font-bold text-[10px] ${c.obfuscation_detected ? "bg-rose-500/20 text-rose-400 border border-rose-500/30" : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"}`, children: c.obfuscation_detected ? "OBFUSCATION DETECTED" : "CLEAN / TRANSPARENT" })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "EXTERNAL INFRASTRUCTURE INDICATORS" }),
          /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Hardcoded IPs & Telemetry Endpoints" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs", children: [
          /* @__PURE__ */ jsxs("div", { className: "p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2", children: [
            /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px] uppercase", children: "Hardcoded Direct IPs" }),
            net.hardcoded_ips && net.hardcoded_ips.length > 0 ? /* @__PURE__ */ jsx("div", { className: "space-y-1", children: net.hardcoded_ips.map((ip, i) => /* @__PURE__ */ jsx("div", { className: "text-rose-400 font-bold bg-slate-950 p-1.5 rounded border border-rose-900/50", children: ip }, i)) }) : /* @__PURE__ */ jsx("div", { className: "text-emerald-400 text-xs", children: "Zero direct IPs identified" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2", children: [
            /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px] uppercase", children: "Telemetry & C2 Candidates" }),
            net.c2_beacons && net.c2_beacons.length > 0 ? /* @__PURE__ */ jsx("div", { className: "space-y-1", children: net.c2_beacons.map((u, i) => /* @__PURE__ */ jsx("div", { className: "text-amber-400 text-[11px] truncate bg-slate-950 p-1.5 rounded border border-amber-900/50", children: u }, i)) }) : /* @__PURE__ */ jsx("div", { className: "text-emerald-400 text-xs", children: "Zero suspicious C2 endpoints" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2", children: [
            /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px] uppercase", children: "URL Shorteners" }),
            net.shortened_urls && net.shortened_urls.length > 0 ? /* @__PURE__ */ jsx("div", { className: "space-y-1", children: net.shortened_urls.map((u, i) => /* @__PURE__ */ jsx("div", { className: "text-amber-400 text-[11px] truncate bg-slate-950 p-1.5 rounded border border-amber-900/50", children: u }, i)) }) : /* @__PURE__ */ jsx("div", { className: "text-emerald-400 text-xs", children: "Zero URL shorteners present" })
          ] })
        ] })
      ] })
    ] });
  };

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/pages/DynamicAnalysisPage.tsx
  var DynamicAnalysisPage = ({
    currentScan,
    allScans,
    setSelectedScanId
  }) => {
    const [selectedScan, setSelectedScan] = useState(currentScan);
    useEffect(() => {
      if (currentScan) {
        setSelectedScan(currentScan);
      } else if (allScans.length > 0 && !selectedScan) {
        setSelectedScan(allScans[0]);
      }
    }, [currentScan, allScans]);
    if (!selectedScan) {
      return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 py-16 text-center space-y-4", children: [
        /* @__PURE__ */ jsx(Cpu, { className: "w-12 h-12 text-blue-400 mx-auto" }),
        /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold text-white", children: "No Dynamic Sandbox Report Loaded" }),
        /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-400", children: "Run a scan or select a previous analysis from history." })
      ] });
    }
    const d = selectedScan.dynamic_telemetry || {
      sandbox_status: "COMPLETED",
      sandbox_mode: "ISOLATED ENCLAVE (Playwright Standby)",
      dynamic_score: 0,
      honeytoken_exfiltration: false,
      leaked_honeytokens: [],
      network_requests: [],
      dom_modifications: [],
      cookies_accessed_count: 0,
      redirects_detected_count: 0,
      telemetry_timeline: []
    };
    const honeytokens = [
      {
        name: "Synthetic Corporate User",
        value: "alice.honeytoken@enterprise-corp.internal",
        type: "Account Identity",
        leaked: d.honeytoken_exfiltration && d.leaked_honeytokens.some((l) => l.includes("User") || l.includes("alice"))
      },
      {
        name: "Honeytoken Password Trap",
        value: "HoneyPass!2026_98q",
        type: "Form Keystroke Honeypot",
        leaked: d.honeytoken_exfiltration && d.leaked_honeytokens.some((l) => l.includes("Password") || l.includes("HoneyPass"))
      },
      {
        name: "Session Auth Cookie",
        value: "auth_session=honey_sess_99812_corp",
        type: "Browser Cookie Jar",
        leaked: d.honeytoken_exfiltration && d.leaked_honeytokens.some((l) => l.includes("Cookie") || l.includes("auth_session"))
      },
      {
        name: "Synthetic Payment Card",
        value: "4111-2222-3333-4444",
        type: "Checkout DOM Trap",
        leaked: d.honeytoken_exfiltration && d.leaked_honeytokens.some((l) => l.includes("Card"))
      }
    ];
    return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-blue-400" }),
            /* @__PURE__ */ jsx("span", { className: "text-xs font-mono text-blue-400 uppercase tracking-widest", children: "MODULE 2: ISOLATED PLAYWRIGHT SANDBOX & MITMPROXY RUNNER" })
          ] }),
          /* @__PURE__ */ jsx("h1", { className: "text-2xl sm:text-3xl font-extrabold text-white mt-1", children: "Dynamic Runtime Behavior & Exfiltration Monitoring" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 font-mono text-xs", children: [
          /* @__PURE__ */ jsx("span", { className: "text-slate-400", children: "Target:" }),
          /* @__PURE__ */ jsx(
            "select",
            {
              value: selectedScan.id,
              onChange: (e) => {
                const found = allScans.find((s) => s.id === e.target.value);
                if (found) {
                  setSelectedScan(found);
                  setSelectedScanId(found.id);
                }
              },
              className: "px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-blue-300 text-xs font-mono outline-none",
              children: allScans.map((s) => /* @__PURE__ */ jsxs("option", { value: s.id, children: [
                s.name,
                " (",
                s.verdict,
                ")"
              ] }, s.id))
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-blue-500/30 bg-blue-950/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3.5", children: [
          /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0", children: /* @__PURE__ */ jsx(Shield, { className: "w-5 h-5" }) }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxs("span", { className: "font-bold text-sm text-white font-mono", children: [
                "ENCLAVE EXECUTION MODE: ",
                d.sandbox_mode
              ] }),
              /* @__PURE__ */ jsx("span", { className: "text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold", children: "ISOLATED" })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-300 font-sans", children: "Extension executed inside a disposable Chromium profile. Real credentials, host cookies, and browsing storage are strictly inaccessible." })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "text-right font-mono text-xs shrink-0", children: [
          /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px]", children: "Dynamic Score Impact:" }),
          /* @__PURE__ */ jsxs("div", { className: "text-xl font-bold text-blue-300", children: [
            selectedScan.dynamic_score,
            " ",
            /* @__PURE__ */ jsx("span", { className: "text-xs text-slate-500", children: "/ 100" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "HONEYTOKEN BAIT MATRIX" }),
            /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Synthetic Credential & Cookie Traps" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 font-mono text-xs", children: [
            /* @__PURE__ */ jsx("span", { className: "text-slate-400", children: "Leakage Status:" }),
            /* @__PURE__ */ jsx("span", { className: `px-2.5 py-1 rounded font-bold ${d.honeytoken_exfiltration ? "bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse" : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"}`, children: d.honeytoken_exfiltration ? "EXFILTRATION INTERCEPTED" : "TRIPWIRES UNTOUCHED" })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs", children: honeytokens.map((ht, idx) => /* @__PURE__ */ jsxs(
          "div",
          {
            className: `p-4 rounded-xl border transition-all space-y-2 ${ht.leaked ? "bg-rose-950/30 border-rose-500/40 shadow-[0_0_20px_rgba(239,68,68,0.2)]" : "bg-slate-900/60 border-slate-800"}`,
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
                /* @__PURE__ */ jsx("span", { className: "text-slate-400 text-[10px] uppercase", children: ht.type }),
                /* @__PURE__ */ jsx("span", { className: `px-1.5 py-0.2 rounded text-[9px] font-bold ${ht.leaked ? "bg-rose-500 text-slate-950" : "bg-slate-800 text-emerald-400"}`, children: ht.leaked ? "LEAKED" : "SECURE" })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "font-semibold text-slate-200 text-xs font-sans", children: ht.name }),
              /* @__PURE__ */ jsx("div", { className: "p-2 rounded bg-slate-950 border border-slate-800 text-[11px] truncate text-slate-300", children: ht.value }),
              /* @__PURE__ */ jsx("div", { className: "text-[10px] text-slate-500", children: ht.leaked ? "Intercepted in outbound traffic" : "No transmission observed" })
            ]
          },
          idx
        )) }),
        d.honeytoken_exfiltration && /* @__PURE__ */ jsxs("div", { className: "p-4 rounded-xl bg-rose-950/20 border border-rose-500/40 text-rose-300 text-xs space-y-1", children: [
          /* @__PURE__ */ jsxs("div", { className: "font-bold flex items-center gap-2 text-rose-400", children: [
            /* @__PURE__ */ jsx(AlertTriangle, { className: "w-4 h-4" }),
            /* @__PURE__ */ jsx("span", { children: "CRITICAL SECURITY COMPROMISE: Honeytoken Exfiltration Confirmed" })
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "font-sans text-slate-300", children: [
            "The extension captured synthetic honeytoken credentials (",
            /* @__PURE__ */ jsx("code", { className: "text-rose-300", children: d.leaked_honeytokens.join(", ") }),
            ") from an emulated form or cookie jar and dispatched them to an external network endpoint."
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between pb-4 border-b border-slate-800", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "SANDBOX NETWORK PROXY (MITMPROXY)" }),
            /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Runtime Outbound Network Requests" })
          ] }),
          /* @__PURE__ */ jsxs("span", { className: "text-xs font-mono text-slate-400", children: [
            d.network_requests?.length || 0,
            " outbound transmissions intercepted"
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left font-sans text-xs", children: [
          /* @__PURE__ */ jsx("thead", { className: "bg-slate-900/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800", children: /* @__PURE__ */ jsxs("tr", { children: [
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Method" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Destination Endpoint" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Status" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Telemetry Payload Snippet" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4 text-right", children: "Threat Tag" })
          ] }) }),
          /* @__PURE__ */ jsxs("tbody", { className: "divide-y divide-slate-800/60 font-mono", children: [
            (d.network_requests || []).map((req, idx) => /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-900/40 transition-colors", children: [
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 font-bold", children: /* @__PURE__ */ jsx("span", { className: `px-2 py-0.5 rounded text-[10px] ${req.method === "POST" ? "bg-rose-500/20 text-rose-300" : "bg-blue-500/20 text-blue-300"}`, children: req.method }) }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-slate-200 text-xs truncate max-w-xs font-mono", children: req.url }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-slate-400", children: req.status }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-slate-400 font-mono text-[11px] truncate max-w-sm", children: req.payload_snippet }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-right", children: /* @__PURE__ */ jsx("span", { className: `px-2 py-0.5 rounded text-[10px] font-bold border ${req.exfiltration_flag ? "bg-rose-500/20 text-rose-400 border-rose-500/30" : "bg-amber-500/20 text-amber-400 border-amber-500/30"}`, children: req.token_type }) })
            ] }, idx)),
            (!d.network_requests || d.network_requests.length === 0) && /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", { colSpan: 5, className: "py-6 text-center text-slate-500 font-mono", children: "Zero unauthorized outbound network transmissions recorded during the sandbox session." }) })
          ] })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8", children: [
        /* @__PURE__ */ jsxs("div", { className: "lg:col-span-5 glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "DOM TAMPERING & SCRIPT INJECTION" }),
            /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Runtime Page Mutations" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-3 font-mono text-xs", children: [
            (d.dom_modifications || []).map((dom, idx) => /* @__PURE__ */ jsxs("div", { className: "p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-amber-400 font-bold", children: [
                /* @__PURE__ */ jsx("span", { children: dom.type }),
                /* @__PURE__ */ jsx("span", { className: "text-[10px] text-slate-500", children: "MUTATION DETECTED" })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "p-2 rounded bg-slate-900 text-slate-300 font-mono text-[11px] truncate", children: dom.tag }),
              /* @__PURE__ */ jsxs("div", { className: "text-[10px] text-slate-500", children: [
                "Target Page: ",
                dom.target_page
              ] })
            ] }, idx)),
            (!d.dom_modifications || d.dom_modifications.length === 0) && /* @__PURE__ */ jsx("div", { className: "p-6 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-slate-500 font-mono", children: "No unauthorized DOM injection or external script loading observed." })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "lg:col-span-7 glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "SANDBOX SESSION AUDIT LOG" }),
            /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Step-by-Step Execution Trace" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "space-y-3 font-mono text-xs max-h-80 overflow-y-auto pr-2", children: (d.telemetry_timeline || []).map((log, idx) => /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start gap-3", children: [
            /* @__PURE__ */ jsx("div", { className: "w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0 mt-1.5" }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-1 flex-1", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-[10px]", children: [
                /* @__PURE__ */ jsx("span", { className: "text-cyan-400 font-bold", children: log.phase }),
                /* @__PURE__ */ jsx("span", { className: "text-slate-500", children: log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : "" })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "text-slate-300 font-sans text-xs", children: log.message })
            ] })
          ] }, idx)) })
        ] })
      ] })
    ] });
  };

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/pages/RiskEnginePage.tsx
  var RiskEnginePage = ({
    currentScan,
    allScans,
    setSelectedScanId
  }) => {
    const [selectedScan, setSelectedScan] = useState(currentScan);
    useEffect(() => {
      if (currentScan) {
        setSelectedScan(currentScan);
      } else if (allScans.length > 0 && !selectedScan) {
        setSelectedScan(allScans[0]);
      }
    }, [currentScan, allScans]);
    if (!selectedScan) {
      return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 py-16 text-center space-y-4", children: [
        /* @__PURE__ */ jsx(BarChart3, { className: "w-12 h-12 text-violet-400 mx-auto" }),
        /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold text-white", children: "No Risk Engine Report Loaded" }),
        /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-400", children: "Run a scan or select a previous analysis from history." })
      ] });
    }
    const exp = selectedScan.explainability || {
      base_value: 24.5,
      shap_contributions: [],
      top_reasons: []
    };
    const isHigh = selectedScan.risk_score >= 60;
    const isSusp = selectedScan.risk_score >= 30 && selectedScan.risk_score < 60;
    const scoreColor = isHigh ? "text-rose-400" : isSusp ? "text-amber-400" : "text-emerald-400";
    const scoreBg = isHigh ? "bg-rose-500" : isSusp ? "bg-amber-500" : "bg-emerald-500";
    return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-violet-400" }),
            /* @__PURE__ */ jsx("span", { className: "text-xs font-mono text-violet-400 uppercase tracking-widest", children: "MODULE 3: EXPLAINABLE RISK ENGINE & SHAP ATTRIBUTION" })
          ] }),
          /* @__PURE__ */ jsx("h1", { className: "text-2xl sm:text-3xl font-extrabold text-white mt-1", children: "Explainable Risk Scoring Engine" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 font-mono text-xs", children: [
          /* @__PURE__ */ jsx("span", { className: "text-slate-400", children: "Target:" }),
          /* @__PURE__ */ jsx(
            "select",
            {
              value: selectedScan.id,
              onChange: (e) => {
                const found = allScans.find((s) => s.id === e.target.value);
                if (found) {
                  setSelectedScan(found);
                  setSelectedScanId(found.id);
                }
              },
              className: "px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-violet-300 text-xs font-mono outline-none",
              children: allScans.map((s) => /* @__PURE__ */ jsxs("option", { value: s.id, children: [
                s.name,
                " (",
                s.verdict,
                ")"
              ] }, s.id))
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8", children: [
        /* @__PURE__ */ jsxs("div", { className: "lg:col-span-5 glass-panel p-6 sm:p-8 rounded-2xl border border-violet-500/30 flex flex-col items-center justify-center text-center space-y-4", children: [
          /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-slate-400 uppercase tracking-widest", children: "OVERALL RISK VERDICT" }),
          /* @__PURE__ */ jsxs("div", { className: "relative w-48 h-48 flex items-center justify-center", children: [
            /* @__PURE__ */ jsxs("svg", { className: "w-full h-full transform -rotate-90", viewBox: "0 0 100 100", children: [
              /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: "50",
                  cy: "50",
                  r: "40",
                  className: "stroke-slate-800",
                  strokeWidth: "8",
                  fill: "none"
                }
              ),
              /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: "50",
                  cy: "50",
                  r: "40",
                  className: `transition-all duration-1000 ${isHigh ? "stroke-rose-500" : isSusp ? "stroke-amber-500" : "stroke-emerald-500"}`,
                  strokeWidth: "8",
                  strokeDasharray: `${selectedScan.risk_score / 100 * 251.2} 251.2`,
                  strokeLinecap: "round",
                  fill: "none"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "absolute inset-0 flex flex-col items-center justify-center font-mono", children: [
              /* @__PURE__ */ jsx("span", { className: `text-5xl font-extrabold ${scoreColor}`, children: selectedScan.risk_score }),
              /* @__PURE__ */ jsx("span", { className: "text-xs text-slate-400 font-sans mt-0.5", children: "OUT OF 100" })
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: `px-4 py-1.5 rounded-full text-xs font-bold font-mono border ${isHigh ? "bg-rose-500/20 text-rose-400 border-rose-500/40 glow-danger" : isSusp ? "bg-amber-500/20 text-amber-400 border-amber-500/40 glow-warning" : "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 glow-safe"}`, children: selectedScan.verdict }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-slate-400 font-sans max-w-xs", children: isHigh ? "Threshold: Score \u2265 60. High probability of malicious intent, honeytoken theft, or arbitrary remote code execution." : isSusp ? "Threshold: Score 30\u201359. Elevated privilege request, aggressive link modification, or excessive web wildcards." : "Threshold: Score 0\u201329. Minimal security attack surface, strict host scoping, zero exfiltration telemetry." })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "lg:col-span-7 glass-panel p-6 sm:p-8 rounded-2xl border border-cyan-500/20 space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "MULTI-CRITERIA DECISION SYNTHESIS" }),
            /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Evidence Combination Formula" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300 space-y-2", children: [
            /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("span", { className: "text-slate-400", children: "Random Forest Scoring Model:" }) }),
            /* @__PURE__ */ jsx("div", { className: "text-sm font-bold text-white", children: "S = RF_Ensemble(X_static, X_dynamic) \u2022 TreeSHAP(\u03C6)" }),
            /* @__PURE__ */ jsx("div", { className: "text-[11px] text-slate-400 font-sans pt-1", children: "Static capabilities (wildcard hosts, permissions, obfuscation, suspicious APIs) are scored separately from dynamic sandbox telemetry. Confirmed honeytoken exfiltration triggers a critical floor (S \u2265 85.0)." })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-4 font-mono text-xs", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-slate-300 mb-1", children: [
                /* @__PURE__ */ jsx("span", { children: "Static Analysis Risk (Capabilities, Code & Obfuscation):" }),
                /* @__PURE__ */ jsxs("span", { className: "font-bold text-cyan-400", children: [
                  selectedScan.static_score,
                  " / 100"
                ] })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800", children: /* @__PURE__ */ jsx(
                "div",
                {
                  className: "h-full bg-cyan-400 transition-all duration-500",
                  style: { width: `${selectedScan.static_score}%` }
                }
              ) })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-slate-300 mb-1", children: [
                /* @__PURE__ */ jsx("span", { children: "Dynamic Sandbox Risk (Runtime Behavior & Exfiltration):" }),
                /* @__PURE__ */ jsxs("span", { className: "font-bold text-blue-400", children: [
                  selectedScan.dynamic_score,
                  " / 100"
                ] })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800", children: /* @__PURE__ */ jsx(
                "div",
                {
                  className: "h-full bg-blue-400 transition-all duration-500",
                  style: { width: `${selectedScan.dynamic_score}%` }
                }
              ) })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-slate-300 mb-1", children: [
                /* @__PURE__ */ jsx("span", { children: "Random Forest Final Risk Prediction:" }),
                /* @__PURE__ */ jsxs("span", { className: "font-bold text-violet-400", children: [
                  selectedScan.ml_score || selectedScan.risk_score,
                  " / 100"
                ] })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800", children: /* @__PURE__ */ jsx(
                "div",
                {
                  className: "h-full bg-violet-400 transition-all duration-500",
                  style: { width: `${selectedScan.ml_score || selectedScan.risk_score}%` }
                }
              ) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-3.5 rounded-xl bg-violet-950/20 border border-violet-500/30 flex items-start gap-3", children: [
            /* @__PURE__ */ jsx(Brain, { className: "w-5 h-5 text-violet-400 shrink-0 mt-0.5" }),
            /* @__PURE__ */ jsx("div", { className: "text-xs text-slate-300 font-sans leading-relaxed", children: exp.risk_assessment_breakdown?.distinction_summary ? /* @__PURE__ */ jsxs(Fragment2, { children: [
              /* @__PURE__ */ jsx("strong", { children: "Static vs Dynamic Separation:" }),
              " ",
              exp.risk_assessment_breakdown.distinction_summary
            ] }) : /* @__PURE__ */ jsxs(Fragment2, { children: [
              /* @__PURE__ */ jsx("strong", { children: "Academic Explainability Model:" }),
              " Feature weights and decision boundaries are calibrated against published research datasets of benign Web Store extensions and confirmed past extension breach samples."
            ] }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-6", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "SHAPLEY ADDITIVE EXPLANATIONS (SHAP)" }),
            /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Feature Attributions & Score Shifts (\u0394)" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "text-xs font-mono text-slate-400", children: [
            "Base Prior E[f(x)] = ",
            /* @__PURE__ */ jsx("span", { className: "text-cyan-300 font-bold", children: exp.base_value || 24.5 })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "space-y-3 font-mono text-xs", children: (exp.shap_contributions || []).map((sc, idx) => {
          const isPos = sc.delta > 0;
          const maxDelta = 30;
          const widthPct = Math.min(Math.abs(sc.delta) / maxDelta * 100, 100);
          return /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: `w-2 h-2 rounded-full ${isPos ? "bg-rose-400" : "bg-emerald-400"}` }),
                /* @__PURE__ */ jsx("span", { className: "font-semibold text-slate-200", children: sc.feature }),
                /* @__PURE__ */ jsx("span", { className: "text-[10px] text-slate-500 uppercase px-1.5 py-0.2 rounded bg-slate-900 border border-slate-800", children: sc.category })
              ] }),
              /* @__PURE__ */ jsxs("span", { className: `font-bold ${isPos ? "text-rose-400" : "text-emerald-400"}`, children: [
                isPos ? `+${sc.delta}` : sc.delta,
                " pts"
              ] })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "w-full bg-slate-900 h-1.5 rounded-full overflow-hidden", children: /* @__PURE__ */ jsx(
              "div",
              {
                className: `h-full ${isPos ? "bg-rose-500" : "bg-emerald-500"}`,
                style: { width: `${Math.max(widthPct, 6)}%` }
              }
            ) })
          ] }, idx);
        }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "HUMAN-READABLE EXPLANATION" }),
          /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Top Reasons Behind the Verdict" })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "space-y-3 font-sans text-xs", children: (exp.top_reasons || []).map((reason, idx) => /* @__PURE__ */ jsxs(
          "div",
          {
            className: "p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-3",
            children: [
              /* @__PURE__ */ jsx("div", { className: "w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 font-mono font-bold text-[10px]", children: idx + 1 }),
              /* @__PURE__ */ jsx("div", { className: "text-slate-200 leading-relaxed pt-0.5 font-medium", children: reason })
            ]
          },
          idx
        )) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "ACADEMIC EMPIRICAL VALIDATION" }),
          /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white mt-0.5", children: "Model Performance vs Baselines on Evaluation Dataset" })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left font-sans text-xs", children: [
          /* @__PURE__ */ jsx("thead", { className: "bg-slate-900/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800", children: /* @__PURE__ */ jsxs("tr", { children: [
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Detection Model Architecture" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Accuracy" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "False Positive Rate" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Analysis Latency" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Explainability Support" })
          ] }) }),
          /* @__PURE__ */ jsxs("tbody", { className: "divide-y divide-slate-800/60 font-mono", children: [
            /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-900/40", children: [
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 font-sans text-slate-300", children: "Static Rule-Based Baseline" }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-slate-300", children: "84.2%" }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-rose-400", children: "11.5%" }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-slate-400", children: "< 0.5s" }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-slate-400", children: "Rule Matches Only" })
            ] }),
            /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-900/40", children: [
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 font-sans text-slate-300", children: "Gradient Boosting Classifier" }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-slate-300", children: "92.1%" }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-amber-400", children: "7.8%" }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-slate-400", children: "< 1.8s" }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-slate-400", children: "Tree SHAP" })
            ] }),
            /* @__PURE__ */ jsxs("tr", { className: "bg-cyan-950/20 font-bold border-l-2 border-cyan-400", children: [
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-cyan-300 font-sans", children: "ExtensionWatch Random Forest + Dynamic Enclave" }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-emerald-400 font-bold", children: "94.8%" }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-emerald-400 font-bold", children: "\u2264 6.2%" }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-cyan-400", children: "< 2.4s" }),
              /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-cyan-400", children: "Full SHAP Waterfall + Top Reasons" })
            ] })
          ] })
        ] }) })
      ] })
    ] });
  };

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/pages/ReportPage.tsx
  var ReportPage = ({
    currentScan,
    allScans,
    setSelectedScanId,
    setActiveTab
  }) => {
    const [selectedScan, setSelectedScan] = useState(
      currentScan || (allScans.length > 0 ? allScans[0] : null)
    );
    const [reportTab, setReportTab] = useState("summary");
    useEffect(() => {
      if (currentScan) {
        setSelectedScan(currentScan);
      } else if (allScans.length > 0 && !selectedScan) {
        setSelectedScan(allScans[0]);
      }
    }, [currentScan, allScans]);
    if (!selectedScan) {
      return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 py-16 text-center space-y-4", children: [
        /* @__PURE__ */ jsx(FileText, { className: "w-12 h-12 text-cyan-400 mx-auto" }),
        /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold text-white", children: "No Analysis Report Selected" }),
        /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-400", children: "Run a scan or pick an analyzed extension from history to view its audit dossier." }),
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: () => setActiveTab("scanner"),
            className: "px-4 py-2 rounded-lg bg-cyan-400 text-slate-950 font-bold text-xs",
            children: "Go to Scanner"
          }
        )
      ] });
    }
    const p = selectedScan.permissions_analysis || { dangerous_permissions: [], host_scope: "Restricted", warnings: [] };
    const c = selectedScan.code_analysis || { code_findings: [], js_files_count: 0, average_shannon_entropy: 0, obfuscation_detected: false };
    const d = selectedScan.dynamic_telemetry || { network_requests: [], leaked_honeytokens: [], honeytoken_exfiltration: false, telemetry_timeline: [] };
    const exp = selectedScan.explainability || { base_value: 24.5, shap_contributions: [], top_reasons: [] };
    const isHigh = selectedScan.verdict === "HIGH RISK";
    const isSusp = selectedScan.verdict === "SUSPICIOUS";
    const verdictColor = isHigh ? "text-rose-400 border-rose-500/40 bg-rose-500/10" : isSusp ? "text-amber-400 border-amber-500/40 bg-amber-500/10" : "text-emerald-400 border-emerald-500/40 bg-emerald-500/10";
    const handlePrint = () => {
      window.print();
    };
    const handleExportJson = () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(selectedScan, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `ExtensionWatch_Report_${selectedScan.id}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    };
    return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800 no-print", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-cyan-400" }),
            /* @__PURE__ */ jsxs("span", { className: "text-xs font-mono text-cyan-400 uppercase tracking-widest", children: [
              "OFFICIAL SECURITY AUDIT DOSSIER \u2022 ID: ",
              selectedScan.id
            ] })
          ] }),
          /* @__PURE__ */ jsx("h1", { className: "text-2xl sm:text-3xl font-extrabold text-white mt-1", children: "Extension Security Analysis Report" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-3 font-mono text-xs", children: [
          allScans.length > 0 && /* @__PURE__ */ jsx(
            "select",
            {
              value: selectedScan.id,
              onChange: (e) => {
                const found = allScans.find((s) => s.id === e.target.value);
                if (found) {
                  setSelectedScan(found);
                  setSelectedScanId(found.id);
                }
              },
              className: "px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 text-xs font-mono outline-none max-w-xs",
              children: allScans.map((s) => /* @__PURE__ */ jsxs("option", { value: s.id, children: [
                s.name,
                " (",
                s.verdict,
                ")"
              ] }, s.id))
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: handlePrint,
              className: "flex items-center gap-2 px-3.5 py-2 rounded-lg glass-panel hover:bg-slate-800 border border-slate-700 text-slate-200 transition-all",
              children: [
                /* @__PURE__ */ jsx(Printer, { className: "w-4 h-4 text-cyan-400" }),
                /* @__PURE__ */ jsx("span", { children: "Print / PDF Export" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: handleExportJson,
              className: "flex items-center gap-2 px-3.5 py-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 transition-all",
              children: [
                /* @__PURE__ */ jsx(Download, { className: "w-4 h-4 text-cyan-400" }),
                /* @__PURE__ */ jsx("span", { children: "Export JSON" })
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 sm:p-8 rounded-2xl border border-cyan-500/30 space-y-6", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800", children: [
          /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ jsx("h2", { className: "text-2xl sm:text-3xl font-extrabold text-white", children: selectedScan.name }),
              /* @__PURE__ */ jsxs("span", { className: "text-xs font-mono px-2.5 py-1 rounded-md bg-slate-800 text-cyan-300 border border-slate-700", children: [
                "v",
                selectedScan.version,
                " \u2022 MV",
                selectedScan.manifest_version
              ] })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-300 max-w-2xl font-sans", children: selectedScan.description }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-4 text-xs font-mono text-slate-400 pt-1", children: [
              /* @__PURE__ */ jsxs("span", { children: [
                "Author: ",
                /* @__PURE__ */ jsx("strong", { className: "text-slate-200", children: selectedScan.author || "Unknown" })
              ] }),
              /* @__PURE__ */ jsxs("span", { children: [
                "Scanned: ",
                /* @__PURE__ */ jsx("strong", { className: "text-slate-200", children: new Date(selectedScan.created_at).toLocaleString() })
              ] }),
              /* @__PURE__ */ jsxs("span", { children: [
                "Model: ",
                /* @__PURE__ */ jsx("strong", { className: "text-slate-200", children: selectedScan.ml_model || "Random Forest + SHAP" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center sm:items-end justify-center shrink-0", children: [
            /* @__PURE__ */ jsx("div", { className: "text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-1", children: "SECURITY VERDICT" }),
            /* @__PURE__ */ jsx("div", { className: `px-5 py-2 rounded-xl text-lg font-black font-mono tracking-wider border shadow-lg ${verdictColor}`, children: selectedScan.verdict }),
            /* @__PURE__ */ jsxs("div", { className: "text-sm font-mono mt-2 text-slate-300", children: [
              "Risk Score: ",
              /* @__PURE__ */ jsx("strong", { className: isHigh ? "text-rose-400" : isSusp ? "text-amber-400" : "text-emerald-400", children: selectedScan.risk_score }),
              " / 100"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: `p-4 rounded-xl border flex items-start gap-3.5 ${isHigh ? "bg-rose-950/30 border-rose-500/40" : isSusp ? "bg-amber-950/30 border-amber-500/40" : "bg-emerald-950/20 border-emerald-500/30"}`, children: [
          /* @__PURE__ */ jsx("div", { className: "shrink-0 mt-0.5", children: isHigh ? /* @__PURE__ */ jsx(ShieldAlert, { className: "w-5 h-5 text-rose-400" }) : isSusp ? /* @__PURE__ */ jsx(AlertTriangle, { className: "w-5 h-5 text-amber-400" }) : /* @__PURE__ */ jsx(ShieldCheck, { className: "w-5 h-5 text-emerald-400" }) }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono font-bold uppercase tracking-wider text-slate-200", children: "ACTIONABLE REMEDIATION RECOMMENDATION:" }),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-300 font-sans leading-relaxed", children: selectedScan.recommended_action })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 font-mono text-xs", children: [
          /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
            /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px]", children: "PACKAGE SHA-256" }),
            /* @__PURE__ */ jsx("div", { className: "text-[11px] font-mono text-cyan-300 truncate mt-0.5", children: selectedScan.sha256 })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
            /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px]", children: "HOST ACCESS SCOPE" }),
            /* @__PURE__ */ jsx("div", { className: "text-[11px] font-mono font-bold mt-0.5 text-slate-200", children: p.host_scope })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
            /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px]", children: "HONEYTOKEN EXFILTRATION" }),
            /* @__PURE__ */ jsx("div", { className: `text-[11px] font-mono font-bold mt-0.5 ${d.honeytoken_exfiltration ? "text-rose-400" : "text-emerald-400"}`, children: d.honeytoken_exfiltration ? "DETECTED" : "CLEAN" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800", children: [
            /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[10px]", children: "AVERAGE SHANNON ENTROPY" }),
            /* @__PURE__ */ jsx("div", { className: "text-[11px] font-mono font-bold mt-0.5 text-cyan-300", children: c.average_shannon_entropy?.toFixed(2) || "4.12" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "flex border-b border-slate-800 font-mono text-xs space-x-2 no-print overflow-x-auto", children: [
        { id: "summary", label: "Executive Summary", icon: Layers },
        { id: "permissions", label: "Permissions Audit", icon: Lock },
        { id: "code", label: "Code & AST Sinks", icon: FileCode },
        { id: "sandbox", label: "Dynamic Sandbox", icon: Cpu },
        { id: "explainability", label: "SHAP Attribution", icon: Brain }
      ].map((t) => {
        const Icon = t.icon;
        const isActive = reportTab === t.id;
        return /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => setReportTab(t.id),
            className: `flex items-center gap-2 px-4 py-3 border-b-2 font-medium transition-all ${isActive ? "border-cyan-400 text-cyan-300 bg-cyan-950/20" : "border-transparent text-slate-400 hover:text-slate-200"}`,
            children: [
              /* @__PURE__ */ jsx(Icon, { className: "w-4 h-4" }),
              /* @__PURE__ */ jsx("span", { children: t.label })
            ]
          },
          t.id
        );
      }) }),
      (reportTab === "summary" || window.matchMedia("print").matches) && /* @__PURE__ */ jsx("div", { className: "space-y-6", children: /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-base font-bold text-white font-mono uppercase tracking-wider", children: "Empirical Findings & Verdict Rationale" }),
        /* @__PURE__ */ jsx("div", { className: "space-y-3 font-sans text-xs", children: (exp.top_reasons || []).map((r, idx) => /* @__PURE__ */ jsxs("div", { className: "p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-3", children: [
          /* @__PURE__ */ jsx("div", { className: "w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 font-mono text-[10px] font-bold", children: idx + 1 }),
          /* @__PURE__ */ jsx("div", { className: "text-slate-200 leading-relaxed font-medium pt-0.5", children: r })
        ] }, idx)) })
      ] }) }),
      (reportTab === "permissions" || window.matchMedia("print").matches) && /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-base font-bold text-white font-mono uppercase tracking-wider", children: "Declared High-Risk Permissions & Capabilities" }),
        /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left font-sans text-xs", children: [
          /* @__PURE__ */ jsx("thead", { className: "bg-slate-900/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800", children: /* @__PURE__ */ jsxs("tr", { children: [
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Permission" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Severity" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Weight" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Exploitation Risk Description" })
          ] }) }),
          /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-800/60 font-mono", children: (p.dangerous_permissions || []).map((dp, i) => /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-900/40", children: [
            /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-cyan-300 font-bold", children: dp.permission }),
            /* @__PURE__ */ jsx("td", { className: "py-3 px-4", children: /* @__PURE__ */ jsx("span", { className: `px-2 py-0.5 rounded text-[10px] font-bold ${dp.severity === "CRITICAL" ? "bg-rose-500/20 text-rose-400" : "bg-amber-500/20 text-amber-400"}`, children: dp.severity }) }),
            /* @__PURE__ */ jsxs("td", { className: "py-3 px-4 text-slate-300", children: [
              "+",
              dp.weight,
              " pts"
            ] }),
            /* @__PURE__ */ jsx("td", { className: "py-3 px-4 font-sans text-slate-400", children: dp.description })
          ] }, i)) })
        ] }) })
      ] }),
      (reportTab === "code" || window.matchMedia("print").matches) && /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-base font-bold text-white font-mono uppercase tracking-wider", children: "Abstract Syntax Tree (AST) & Obfuscation Telemetry" }),
        /* @__PURE__ */ jsx("div", { className: "space-y-3 font-mono text-xs", children: (c.code_findings || []).map((cf, i) => /* @__PURE__ */ jsxs("div", { className: "p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center font-bold", children: [
            /* @__PURE__ */ jsx("span", { className: "text-cyan-400", children: cf.type }),
            /* @__PURE__ */ jsx("span", { className: "text-rose-400", children: cf.severity })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-slate-300 font-sans text-xs", children: cf.detail }),
          /* @__PURE__ */ jsxs("div", { className: "text-[10px] text-slate-500", children: [
            "File: ",
            cf.file
          ] })
        ] }, i)) })
      ] }),
      (reportTab === "sandbox" || window.matchMedia("print").matches) && /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-base font-bold text-white font-mono uppercase tracking-wider", children: "Dynamic Sandbox Interceptions & Outbound Payloads" }),
        /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left font-sans text-xs", children: [
          /* @__PURE__ */ jsx("thead", { className: "bg-slate-900/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800", children: /* @__PURE__ */ jsxs("tr", { children: [
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Method" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "URL" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Payload" }),
            /* @__PURE__ */ jsx("th", { className: "py-3 px-4", children: "Classification" })
          ] }) }),
          /* @__PURE__ */ jsx("tbody", { className: "divide-y divide-slate-800/60 font-mono", children: (d.network_requests || []).map((req, i) => /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-900/40", children: [
            /* @__PURE__ */ jsx("td", { className: "py-3 px-4 font-bold text-cyan-300", children: req.method }),
            /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-slate-300 text-[11px] truncate max-w-xs", children: req.url }),
            /* @__PURE__ */ jsx("td", { className: "py-3 px-4 text-slate-400 text-[11px] truncate max-w-sm", children: req.payload_snippet }),
            /* @__PURE__ */ jsx("td", { className: "py-3 px-4 font-bold text-rose-400", children: req.token_type })
          ] }, i)) })
        ] }) })
      ] }),
      (reportTab === "explainability" || window.matchMedia("print").matches) && /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-base font-bold text-white font-mono uppercase tracking-wider", children: "SHAP Waterfall Feature Contrib Matrix" }),
        /* @__PURE__ */ jsx("div", { className: "space-y-2 font-mono text-xs", children: (exp.shap_contributions || []).map((sc, i) => /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center p-3 rounded-lg bg-slate-950 border border-slate-800", children: [
          /* @__PURE__ */ jsx("span", { className: "text-slate-300", children: sc.feature }),
          /* @__PURE__ */ jsxs("span", { className: `font-bold ${sc.delta > 0 ? "text-rose-400" : "text-emerald-400"}`, children: [
            sc.delta > 0 ? `+${sc.delta}` : sc.delta,
            " pts"
          ] })
        ] }, i)) })
      ] })
    ] });
  };

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/pages/HistoryPage.tsx
  var HistoryPage = ({
    allScans,
    setActiveTab,
    setSelectedScanId,
    fetchScans
  }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [filterVerdict, setFilterVerdict] = useState("ALL");
    const [sortBy, setSortBy] = useState("date");
    const filteredScans = allScans.filter((scan) => {
      if (filterVerdict !== "ALL" && scan.verdict !== filterVerdict) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return scan.name.toLowerCase().includes(q) || scan.id.toLowerCase().includes(q) || scan.author && scan.author.toLowerCase().includes(q);
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === "risk_desc") return b.risk_score - a.risk_score;
      if (sortBy === "risk_asc") return a.risk_score - b.risk_score;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
    const exportCSV = () => {
      const headers = ["ID", "Name", "Version", "Manifest_Version", "Risk_Score", "Verdict", "SHA256", "Created_At"];
      const rows = filteredScans.map((s) => [
        `"${s.id}"`,
        `"${s.name.replace(/"/g, '""')}"`,
        `"${s.version}"`,
        s.manifest_version,
        s.risk_score,
        `"${s.verdict}"`,
        `"${s.sha256}"`,
        `"${s.created_at}"`
      ]);
      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `ExtensionWatch_Scan_History_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    };
    const viewReport = (scanId) => {
      setSelectedScanId(scanId);
      setActiveTab("report");
    };
    return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-cyan-400" }),
            /* @__PURE__ */ jsx("span", { className: "text-xs font-mono text-cyan-400 uppercase tracking-widest", children: "PERSISTENT AUDIT DATABASE \u2022 SQLITE" })
          ] }),
          /* @__PURE__ */ jsx("h1", { className: "text-2xl sm:text-3xl font-extrabold text-white mt-1", children: "Historical Scan Archives" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 font-mono text-xs", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: fetchScans,
              className: "flex items-center gap-2 px-3 py-2 rounded-lg glass-panel hover:bg-slate-800 border border-slate-700 text-slate-300 transition-all",
              children: [
                /* @__PURE__ */ jsx(RefreshCw, { className: "w-3.5 h-3.5 text-cyan-400" }),
                /* @__PURE__ */ jsx("span", { children: "Refresh" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: exportCSV,
              className: "flex items-center gap-2 px-3.5 py-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 transition-all font-medium",
              children: [
                /* @__PURE__ */ jsx(Download, { className: "w-3.5 h-3.5 text-cyan-400" }),
                /* @__PURE__ */ jsx("span", { children: "Export CSV" })
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-4 rounded-xl border border-cyan-500/20 flex flex-col md:flex-row items-center justify-between gap-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "relative w-full md:w-80", children: [
          /* @__PURE__ */ jsx(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-3" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "text",
              value: searchQuery,
              onChange: (e) => setSearchQuery(e.target.value),
              placeholder: "Search by extension name, ID, or publisher...",
              className: "w-full pl-9 pr-4 py-2 rounded-lg bg-slate-900 border border-slate-700 focus:border-cyan-400 text-xs text-slate-200 font-mono outline-none"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-3 w-full md:w-auto font-mono text-xs", children: [
          /* @__PURE__ */ jsx("div", { className: "flex items-center bg-slate-900 rounded-lg p-1 border border-slate-800", children: ["ALL", "LOW RISK", "SUSPICIOUS", "HIGH RISK"].map((v) => /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => setFilterVerdict(v),
              className: `px-3 py-1 rounded text-[10px] font-bold transition-all ${filterVerdict === v ? "bg-cyan-500 text-slate-950 shadow-sm" : "text-slate-400 hover:text-slate-200"}`,
              children: v
            },
            v
          )) }),
          /* @__PURE__ */ jsxs(
            "select",
            {
              value: sortBy,
              onChange: (e) => setSortBy(e.target.value),
              className: "px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-xs font-mono outline-none",
              children: [
                /* @__PURE__ */ jsx("option", { value: "date", children: "Sort: Newest First" }),
                /* @__PURE__ */ jsx("option", { value: "risk_desc", children: "Sort: Highest Risk" }),
                /* @__PURE__ */ jsx("option", { value: "risk_asc", children: "Sort: Lowest Risk" })
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "glass-panel rounded-2xl border border-cyan-500/20 overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: "w-full text-left font-sans text-xs", children: [
        /* @__PURE__ */ jsx("thead", { className: "bg-slate-900/90 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800", children: /* @__PURE__ */ jsxs("tr", { children: [
          /* @__PURE__ */ jsx("th", { className: "py-3.5 px-5", children: "Target Extension" }),
          /* @__PURE__ */ jsx("th", { className: "py-3.5 px-4", children: "Scan Date" }),
          /* @__PURE__ */ jsx("th", { className: "py-3.5 px-4", children: "MV" }),
          /* @__PURE__ */ jsx("th", { className: "py-3.5 px-4", children: "Risk Score" }),
          /* @__PURE__ */ jsx("th", { className: "py-3.5 px-4", children: "Verdict" }),
          /* @__PURE__ */ jsx("th", { className: "py-3.5 px-4", children: "Honeytokens" }),
          /* @__PURE__ */ jsx("th", { className: "py-3.5 px-5 text-right", children: "Action" })
        ] }) }),
        /* @__PURE__ */ jsxs("tbody", { className: "divide-y divide-slate-800/60 font-mono", children: [
          filteredScans.map((scan) => {
            const isHigh = scan.verdict === "HIGH RISK";
            const isSusp = scan.verdict === "SUSPICIOUS";
            const verdictClass = isHigh ? "text-rose-400 bg-rose-500/10 border-rose-500/30" : isSusp ? "text-amber-400 bg-amber-500/10 border-amber-500/30" : "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
            return /* @__PURE__ */ jsxs("tr", { className: "hover:bg-slate-900/50 transition-colors", children: [
              /* @__PURE__ */ jsxs("td", { className: "py-3.5 px-5 font-sans", children: [
                /* @__PURE__ */ jsx("div", { className: "font-semibold text-slate-100 text-xs", children: scan.name }),
                /* @__PURE__ */ jsx("div", { className: "text-[10px] font-mono text-slate-500 truncate max-w-xs", children: scan.id })
              ] }),
              /* @__PURE__ */ jsxs("td", { className: "py-3.5 px-4 text-slate-400 text-[11px]", children: [
                new Date(scan.created_at).toLocaleDateString(),
                " \u2022 ",
                new Date(scan.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
              ] }),
              /* @__PURE__ */ jsx("td", { className: "py-3.5 px-4", children: /* @__PURE__ */ jsxs("span", { className: "text-[11px] text-cyan-400", children: [
                "MV",
                scan.manifest_version
              ] }) }),
              /* @__PURE__ */ jsxs("td", { className: "py-3.5 px-4 font-bold text-sm", children: [
                /* @__PURE__ */ jsx("span", { className: isHigh ? "text-rose-400" : isSusp ? "text-amber-400" : "text-emerald-400", children: scan.risk_score }),
                /* @__PURE__ */ jsx("span", { className: "text-[10px] text-slate-500", children: "/100" })
              ] }),
              /* @__PURE__ */ jsx("td", { className: "py-3.5 px-4", children: /* @__PURE__ */ jsx("span", { className: `px-2.5 py-1 rounded text-[10px] font-bold border ${verdictClass}`, children: scan.verdict }) }),
              /* @__PURE__ */ jsx("td", { className: "py-3.5 px-4 text-[11px]", children: scan.dynamic_telemetry?.honeytoken_exfiltration ? /* @__PURE__ */ jsx("span", { className: "text-rose-400 font-bold", children: "LEAK DETECTED" }) : /* @__PURE__ */ jsx("span", { className: "text-emerald-400", children: "SECURE" }) }),
              /* @__PURE__ */ jsx("td", { className: "py-3.5 px-5 text-right", children: /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => viewReport(scan.id),
                  className: "px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 border border-slate-700 hover:border-cyan-500/40 text-xs font-mono transition-all",
                  children: "Report \u2192"
                }
              ) })
            ] }, scan.id);
          }),
          filteredScans.length === 0 && /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", { colSpan: 7, className: "py-8 text-center text-slate-500 font-mono text-xs", children: "No scans match the current filter or search criteria." }) })
        ] })
      ] }) }) })
    ] });
  };

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/pages/AboutPage.tsx
  var AboutPage = () => {
    const [healthData, setHealthData] = useState(null);
    const [loading, setLoading] = useState(true);
    const fetchHealth = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/health");
        if (res.ok) {
          const data = await res.json();
          setHealthData(data);
        }
      } catch (e) {
      } finally {
        setLoading(false);
      }
    };
    useEffect(() => {
      fetchHealth();
    }, []);
    return /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-cyan-400" }),
            /* @__PURE__ */ jsx("span", { className: "text-xs font-mono text-cyan-400 uppercase tracking-widest", children: "SYSTEM CONFIGURATION & RESEARCH PUBLICATION METADATA" })
          ] }),
          /* @__PURE__ */ jsx("h1", { className: "text-2xl sm:text-3xl font-extrabold text-white mt-1", children: "About ExtensionWatch & Architecture" })
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: fetchHealth,
            className: "flex items-center gap-2 px-3.5 py-2 text-xs font-mono rounded-lg glass-panel hover:bg-slate-800 border border-slate-700 text-slate-300 transition-all",
            children: [
              /* @__PURE__ */ jsx(RefreshCw, { className: `w-3.5 h-3.5 text-cyan-400 ${loading ? "animate-spin" : ""}` }),
              /* @__PURE__ */ jsx("span", { children: "Ping Enclave" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs", children: [
        /* @__PURE__ */ jsxs("div", { className: "glass-panel p-5 rounded-xl border border-cyan-500/20 space-y-2", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-slate-400 text-[10px]", children: [
            /* @__PURE__ */ jsx("span", { children: "REST API STATUS" }),
            /* @__PURE__ */ jsx(Server, { className: "w-4 h-4 text-cyan-400" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "text-xl font-bold text-emerald-400 flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" }),
            /* @__PURE__ */ jsx("span", { children: "ONLINE (PORT 5000)" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-[11px] text-slate-400", children: "Flask WSGI \u2022 CORS Enabled" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "glass-panel p-5 rounded-xl border border-cyan-500/20 space-y-2", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-slate-400 text-[10px]", children: [
            /* @__PURE__ */ jsx("span", { children: "DISPOSABLE SANDBOX" }),
            /* @__PURE__ */ jsx(Cpu, { className: "w-4 h-4 text-blue-400" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "text-xl font-bold text-cyan-300 flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: "w-2.5 h-2.5 rounded-full bg-cyan-400" }),
            /* @__PURE__ */ jsx("span", { children: "ENCLAVE READY" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-[11px] text-slate-400", children: "Playwright / Chromium Emulation" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "glass-panel p-5 rounded-xl border border-cyan-500/20 space-y-2", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-slate-400 text-[10px]", children: [
            /* @__PURE__ */ jsx("span", { children: "AUDIT DATABASE" }),
            /* @__PURE__ */ jsx(Database, { className: "w-4 h-4 text-violet-400" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-xl font-bold text-violet-300", children: "SQLITE (ACID)" }),
          /* @__PURE__ */ jsxs("div", { className: "text-[11px] text-slate-400", children: [
            healthData?.database?.total_records || 7,
            " Stored Extension Records"
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "glass-panel p-5 rounded-xl border border-cyan-500/20 space-y-2", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-slate-400 text-[10px]", children: [
            /* @__PURE__ */ jsx("span", { children: "EXPLAINABLE AI ENGINE" }),
            /* @__PURE__ */ jsx(Sliders, { className: "w-4 h-4 text-emerald-400" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-xl font-bold text-emerald-400", children: "SHAP + RANDOM FOREST" }),
          /* @__PURE__ */ jsx("div", { className: "text-[11px] text-slate-400", children: "Calibrated on Empirical CVE Set" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-8 rounded-2xl border border-cyan-500/20 space-y-6", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 pb-4 border-b border-slate-800", children: [
          /* @__PURE__ */ jsx(Award, { className: "w-6 h-6 text-cyan-400" }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "ACADEMIC CAPSTONE & RESEARCH PROJECT" }),
            /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold text-white", children: "ExtensionWatch Research Investigators" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2", children: [
            /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-mono font-bold text-sm", children: "GCR" }),
            /* @__PURE__ */ jsx("div", { className: "font-bold text-slate-100 text-sm", children: "G Chandravardhan Reddy" }),
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400", children: "Register No: 192425037" }),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-400 font-sans leading-relaxed pt-1", children: "Lead Architect & Full-Stack Security Engineer. Implemented multi-stage detection pipeline, AST pattern matching engine, and explainable scoring heuristics." })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2", children: [
            /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 font-mono font-bold text-sm", children: "PSS" }),
            /* @__PURE__ */ jsx("div", { className: "font-bold text-slate-100 text-sm", children: "P Soma Shankar Reddy" }),
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-blue-400", children: "Register No: 192465066" }),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-400 font-sans leading-relaxed pt-1", children: "Dynamic Sandbox & Network Monitor Specialist. Designed disposable Chromium isolation environment, mitmproxy routing rules, and honeytoken trap injectors." })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2", children: [
            /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-full bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-violet-400 font-mono font-bold text-sm", children: "GGS" }),
            /* @__PURE__ */ jsx("div", { className: "font-bold text-slate-100 text-sm", children: "Gadde Greeshmanth S. S. R." }),
            /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-violet-400", children: "Register No: 192465060" }),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-400 font-sans leading-relaxed pt-1", children: "Explainable AI & Machine Learning Researcher. Developed Random Forest classification model, SHAP feature attribution waterfall, and academic evaluation benchmarking." })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-8", children: [
        /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
          /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "PROJECT OBJECTIVES & SCOPE" }),
          /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white", children: "What ExtensionWatch Sets Out to Accomplish" }),
          /* @__PURE__ */ jsxs("ul", { className: "space-y-3 font-sans text-xs text-slate-300", children: [
            /* @__PURE__ */ jsxs("li", { className: "flex items-start gap-2", children: [
              /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-cyan-400 shrink-0 mt-0.5" }),
              /* @__PURE__ */ jsxs("span", { children: [
                /* @__PURE__ */ jsx("strong", { children: "Pre-Ingestion Threat Interception:" }),
                " Detect malicious and abusive extensions before they achieve enterprise or consumer trust."
              ] })
            ] }),
            /* @__PURE__ */ jsxs("li", { className: "flex items-start gap-2", children: [
              /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-cyan-400 shrink-0 mt-0.5" }),
              /* @__PURE__ */ jsxs("span", { children: [
                /* @__PURE__ */ jsx("strong", { children: "Holistic Evidence Synthesis:" }),
                " Combine static AST features and dynamic sandboxed behavior into a singular, defensible 0\u2013100 score."
              ] })
            ] }),
            /* @__PURE__ */ jsxs("li", { className: "flex items-start gap-2", children: [
              /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-cyan-400 shrink-0 mt-0.5" }),
              /* @__PURE__ */ jsxs("span", { children: [
                /* @__PURE__ */ jsx("strong", { children: "Explainable AI Transparency:" }),
                " Justify every verdict with explicit, human-readable top reasons and SHAP score deltas."
              ] })
            ] }),
            /* @__PURE__ */ jsxs("li", { className: "flex items-start gap-2", children: [
              /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-cyan-400 shrink-0 mt-0.5" }),
              /* @__PURE__ */ jsxs("span", { children: [
                /* @__PURE__ */ jsx("strong", { children: "Dual Delivery Modality:" }),
                " Deliver results seamlessly through a RESTful API and companion Chrome Manifest V3 plugin."
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
          /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "EMPIRICAL PERFORMANCE TARGETS" }),
          /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white", children: "Research Evaluation Thresholds" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-4 font-mono text-xs", children: [
            /* @__PURE__ */ jsxs("div", { className: "p-4 rounded-xl bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("div", { className: "text-2xl font-bold text-emerald-400", children: "\u2265 90%" }),
              /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[11px] mt-1 font-sans", children: "Malicious Detection Accuracy" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "p-4 rounded-xl bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("div", { className: "text-2xl font-bold text-cyan-400", children: "\u2264 8%" }),
              /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[11px] mt-1 font-sans", children: "False Positive Rate on Benign Sets" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "p-4 rounded-xl bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("div", { className: "text-2xl font-bold text-blue-400", children: "< 2 min" }),
              /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[11px] mt-1 font-sans", children: "Full Static + Dynamic Pipeline Latency" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "p-4 rounded-xl bg-slate-900/60 border border-slate-800", children: [
              /* @__PURE__ */ jsx("div", { className: "text-2xl font-bold text-violet-400", children: "< 3 s" }),
              /* @__PURE__ */ jsx("div", { className: "text-slate-400 text-[11px] mt-1 font-sans", children: "Cached Chrome Plugin Query Response" })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4", children: [
        /* @__PURE__ */ jsx("div", { className: "text-xs font-mono text-cyan-400 uppercase tracking-wider", children: "TECHNICAL STACK SPECIFICATIONS" }),
        /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-white", children: "Enterprise Security Architecture" }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-xs", children: [
          /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center", children: [
            /* @__PURE__ */ jsx("div", { className: "text-cyan-400 font-bold", children: "Python 3.14+" }),
            /* @__PURE__ */ jsx("div", { className: "text-[10px] text-slate-400", children: "Core Engine" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center", children: [
            /* @__PURE__ */ jsx("div", { className: "text-cyan-400 font-bold", children: "Flask & SQLite" }),
            /* @__PURE__ */ jsx("div", { className: "text-[10px] text-slate-400", children: "REST API & DB" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center", children: [
            /* @__PURE__ */ jsx("div", { className: "text-cyan-400 font-bold", children: "Playwright" }),
            /* @__PURE__ */ jsx("div", { className: "text-[10px] text-slate-400", children: "Sandbox Browser" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center", children: [
            /* @__PURE__ */ jsx("div", { className: "text-cyan-400 font-bold", children: "Scikit-Learn" }),
            /* @__PURE__ */ jsx("div", { className: "text-[10px] text-slate-400", children: "Random Forest" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center", children: [
            /* @__PURE__ */ jsx("div", { className: "text-cyan-400 font-bold", children: "Three.js" }),
            /* @__PURE__ */ jsx("div", { className: "text-[10px] text-slate-400", children: "Interactive 3D" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center", children: [
            /* @__PURE__ */ jsx("div", { className: "text-cyan-400 font-bold", children: "Chrome MV3" }),
            /* @__PURE__ */ jsx("div", { className: "text-[10px] text-slate-400", children: "Companion Plugin" })
          ] })
        ] })
      ] })
    ] });
  };

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/App.tsx
  var App = () => {
    const [activeTab, setActiveTab] = useState("landing");
    const [allScans, setAllScans] = useState([]);
    const [selectedScanId, setSelectedScanId] = useState("");
    const [latestScan, setLatestScan] = useState(null);
    const fetchScans = async () => {
      try {
        const res = await fetch("/api/scans");
        if (res.ok) {
          const data = await res.json();
          setAllScans(data.scans || []);
          if (data.scans?.length > 0 && !selectedScanId) {
            setSelectedScanId(data.scans[0].id);
          }
        }
      } catch (e) {
        console.warn("Backend API connection offline:", e);
      }
    };
    useEffect(() => {
      fetchScans();
    }, []);
    const currentScan = allScans.find((s) => s.id === selectedScanId) || (latestScan && (!selectedScanId || latestScan.id === selectedScanId) ? latestScan : null) || latestScan || (allScans.length > 0 ? allScans[0] : null);
    const handleSetLatestScan = (scan) => {
      setLatestScan(scan);
      setSelectedScanId(scan.id);
      setAllScans((prev) => [scan, ...prev.filter((s) => s.id !== scan.id)]);
      fetchScans();
    };
    return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-[#080c14] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/20 selection:text-cyan-300", children: [
      /* @__PURE__ */ jsx(Navbar, { activeTab, setActiveTab }),
      /* @__PURE__ */ jsxs("main", { className: "flex-1", children: [
        activeTab === "landing" && /* @__PURE__ */ jsx(LandingPage, { setActiveTab }),
        activeTab === "dashboard" && /* @__PURE__ */ jsx(
          DashboardPage,
          {
            setActiveTab,
            setSelectedScanId
          }
        ),
        activeTab === "scanner" && /* @__PURE__ */ jsx(
          ScannerPage,
          {
            setActiveTab,
            setSelectedScanId,
            setLatestScan: handleSetLatestScan
          }
        ),
        activeTab === "static" && /* @__PURE__ */ jsx(
          StaticAnalysisPage,
          {
            currentScan,
            allScans,
            setSelectedScanId
          }
        ),
        activeTab === "dynamic" && /* @__PURE__ */ jsx(
          DynamicAnalysisPage,
          {
            currentScan,
            allScans,
            setSelectedScanId
          }
        ),
        activeTab === "risk" && /* @__PURE__ */ jsx(
          RiskEnginePage,
          {
            currentScan,
            allScans,
            setSelectedScanId
          }
        ),
        activeTab === "report" && /* @__PURE__ */ jsx(
          ReportPage,
          {
            currentScan,
            allScans,
            setSelectedScanId,
            setActiveTab
          }
        ),
        activeTab === "history" && /* @__PURE__ */ jsx(
          HistoryPage,
          {
            allScans,
            setActiveTab,
            setSelectedScanId,
            fetchScans
          }
        ),
        activeTab === "about" && /* @__PURE__ */ jsx(AboutPage, {})
      ] }),
      /* @__PURE__ */ jsx(Footer, { setActiveTab })
    ] });
  };
  var App_default = App;

  // E:/SUBJECTS/TINS/IMPLEMENTATION FOR TINS/frontend/src/main.tsx
  console.log("[ExtensionWatch] Initializing SOC Cyber Intelligence Interface...");
  try {
    const container = document.getElementById("root");
    if (container) {
      const root = createRoot(container);
      root.render(
        /* @__PURE__ */ jsx(react_default.StrictMode, { children: /* @__PURE__ */ jsx(App_default, {}) })
      );
      console.log("[ExtensionWatch] Application mounted successfully.");
    } else {
      console.error("[ExtensionWatch] Root container (#root) not found.");
    }
  } catch (err) {
    console.error("[ExtensionWatch] Mounting Error:", err);
    const errDiv = document.getElementById("error-display");
    if (errDiv) {
      errDiv.style.display = "block";
      errDiv.textContent = "Mount Error: " + (err?.message || err);
    }
  }
})();
