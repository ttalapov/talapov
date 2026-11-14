/* Astronomy helpers: Kyiv civil time, sidereal time, horizontal coordinates. No DOM here. */
(function (root) {
  "use strict";

  var RAD = Math.PI / 180;
  var HOUR = 3600000;

  function lastSundayUtc(year, month, hourUtc) {
    var end = new Date(Date.UTC(year, month + 1, 0));
    return Date.UTC(year, month, end.getUTCDate() - end.getUTCDay(), hourUtc);
  }

  /* Kyiv offset from UTC in hours: summer time runs from the last Sunday of March
     to the last Sunday of October, switching at 01:00 UTC. */
  function kyivOffset(utcMs) {
    var year = new Date(utcMs).getUTCFullYear();
    var start = lastSundayUtc(year, 2, 1);
    var end = lastSundayUtc(year, 9, 1);
    return utcMs >= start && utcMs < end ? 3 : 2;
  }

  /* Kyiv wall-clock time, given as if it were UTC, converted to a real UTC timestamp. */
  function kyivToUtc(wallMs) {
    var guess = wallMs - 2 * HOUR;
    return wallMs - kyivOffset(guess) * HOUR;
  }

  /* Local sidereal time in hours for a UTC timestamp and east longitude in degrees. */
  function siderealTime(utcMs, lonDeg) {
    var days = utcMs / 86400000 + 2440587.5 - 2451545.0;
    var lst = (18.697374558 + 24.06570982441908 * days + lonDeg / 15) % 24;
    return lst < 0 ? lst + 24 : lst;
  }

  /* Altitude and azimuth in degrees; azimuth counts from north through east. */
  function horizontal(raHours, decDeg, lstHours, latDeg) {
    var h = (lstHours - raHours) * 15 * RAD;
    var d = decDeg * RAD;
    var lat = latDeg * RAD;
    var alt = Math.asin(Math.sin(lat) * Math.sin(d) + Math.cos(lat) * Math.cos(d) * Math.cos(h));
    var az = Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(lat) - Math.cos(d) * Math.cos(h) * Math.sin(lat));
    var azDeg = az / RAD;
    return { alt: alt / RAD, az: azDeg < 0 ? azDeg + 360 : azDeg };
  }

  var COMPASS = ["північ", "північний схід", "схід", "південний схід", "південь", "південний захід", "захід", "північний захід"];

  function compass(azDeg) {
    return COMPASS[Math.round(azDeg / 45) % 8];
  }

  root.SkyMath = {
    kyivOffset: kyivOffset,
    kyivToUtc: kyivToUtc,
    siderealTime: siderealTime,
    horizontal: horizontal,
    compass: compass
  };
})(window);
