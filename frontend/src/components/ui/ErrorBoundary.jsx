import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "Unexpected rendering error",
    };
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary]", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 bg-[#141416] border border-[#ef4444]/30 rounded-xl text-white font-studio">
          <p className="text-sm font-semibold text-[#ef4444] mb-1">
            {this.props.fallbackTitle || "Something went wrong in this panel."}
          </p>
          <p className="text-xs text-[#A1A1AA] mb-4">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: "" })}
            className="px-4 py-1.5 rounded-full bg-[#CFA5F5] text-[#121214] text-xs font-semibold hover:bg-[#c08ef0] transition-colors"
          >
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
