import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { MONTH_SHORT, parseDate, DAY_SHORT } from '../utils/dateUtils';

export default function Navbar() {
  const location = useLocation();
  const params   = useParams();

  const segments = buildBreadcrumb(location.pathname, params);

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="navbar-brand-dot" />
        Planner
      </Link>

      {segments.length > 0 && (
        <div className="breadcrumb">
          {segments.map((seg, i) => (
            <span className="breadcrumb-item" key={i}>
              {i < segments.length - 1 ? (
                <>
                  <Link to={seg.href} className="breadcrumb-link">{seg.label}</Link>
                  <span className="breadcrumb-sep">›</span>
                </>
              ) : (
                <span className="breadcrumb-current">{seg.label}</span>
              )}
            </span>
          ))}
        </div>
      )}
    </nav>
  );
}

function buildBreadcrumb(pathname, params) {
  const { year, month, weekStart, date } = params;
  const segs = [];

  if (year) {
    segs.push({ label: year, href: `/year/${year}` });
  }
  if (month) {
    const mNum = parseInt(month, 10);
    segs.push({
      label: MONTH_SHORT[mNum - 1],
      href:  `/year/${year}/month/${month}`,
    });
  }
  if (weekStart) {
    segs.push({
      label: `Wk ${weekStart}`,
      href:  `/year/${year}/month/${month}/week/${weekStart}`,
    });
  }
  if (date) {
    const d   = parseDate(date);
    const day = DAY_SHORT[(d.getDay() + 6) % 7]; // Mon=0
    segs.push({
      label: `${day} ${d.getDate()}`,
      href:  `/year/${year}/month/${month}/week/${weekStart}/day/${date}`,
    });
  }

  return segs;
}
