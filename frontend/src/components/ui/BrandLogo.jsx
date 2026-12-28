import React from "react";
import { Link } from "react-router-dom";
import etheraLogo from "../../assets/ethera-logo.png";

export default function BrandLogo({
  to = "/dashboard",
  compact = false,
  className = "",
  textClassName = "",
  iconClassName = "",
  imgClassName = "",
}) {
  return (
    <Link to={to} className={`inline-flex items-center gap-2.5 font-studio ${className}`}>
      <div className={`w-7 h-7 flex items-center justify-center shrink-0 ${iconClassName}`}>
        <img src={etheraLogo} alt="Ethera Logo" className={`w-full h-full object-contain ${imgClassName}`} />
      </div>
      {!compact && (
        <span className={`text-white font-semibold tracking-tight ${textClassName}`}>
          ethera
        </span>
      )}
    </Link>
  );
}
