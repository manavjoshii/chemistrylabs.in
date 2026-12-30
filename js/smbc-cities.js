/* ── Where the room is, Sunday by Sunday ──────────────────────────────
   The city belongs to the Sunday, not to the club. Every Sunday a page
   can show gets a line here, including the ones in Ahmedabad. An untagged
   date reads as "the usual place", and there is no usual place any more.

   Dates are YYYY-MM-DD, the same shape the date tiles and the CRM use.
   The tiles, the tick box, the row that reaches the CRM and the seat page
   all read this one table, so a city can never be right in one place and
   wrong in another. That is the whole reason it lives in its own file.

   TO OPEN A SUNDAY, add one line to BY_SUNDAY: the date and its city, or a
   list when two cities meet that day. After ONLY_LISTED_AFTER a Sunday with
   no line is not on, and the apply form does not offer it.

   DEFAULT_CITY is only the net under an old Sunday nobody filled in.
   ─────────────────────────────────────────────────────────────────── */
(function (root) {
  var DEFAULT_CITY = 'Ahmedabad';

  var BY_SUNDAY = {
    '2026-09-27': 'Ahmedabad',
    '2026-10-04': 'Surat',
    '2026-10-11': 'Jaipur',
    '2026-10-18': 'Mumbai',
    '2026-10-25': 'Ahmedabad',
    '2026-11-01': 'Ahmedabad',
    '2026-11-08': 'Ahmedabad',
    '2026-11-15': 'Ahmedabad',
    '2026-11-22': 'Jaipur',
    '2026-11-29': 'Ahmedabad',
    '2026-12-06': 'Vadodara',
    '2026-12-13': 'Surat',
    '2026-12-20': 'Mumbai',
    '2026-12-27': 'Ahmedabad',
    /* Manav's January schedule, 30 December 2026. 24 January is Vadodara or
       Vancouver, and both stay up until he says which. Each new Sunday is one
       line; two cities are a list. */
    '2027-01-10': 'Vadodara',
    '2027-01-17': 'Ahmedabad',
    '2027-01-24': ['Vadodara', 'Vancouver']
  };

  /* Manav, 2026-11-04: no room on 8 November, it is Diwali. A Sunday here
     is left off the apply form and the calendar, whatever the CRM says. */
  var CLOSED_BY_SUNDAY = {
    '2026-11-08': 'Diwali break',
    /* Manav, 29 December 2026: "Nothing that day." */
    '2027-01-03': 'No Build Club'
  };

  /* After this Sunday, only a Sunday with its own line above is on. The old
     plan for January (pairs of cities, then all four every week) was withdrawn
     on 25 December 2026 and taken out of this file. */
  var ONLY_LISTED_AFTER = '2026-12-27';
  var CITIES = ['Ahmedabad', 'Surat', 'Jaipur', 'Mumbai'];

  function citiesAt(iso) {
    var d = String(iso || '').slice(0, 10);
    if (CLOSED_BY_SUNDAY[d]) return [];
    if (BY_SUNDAY[d]) return [].concat(BY_SUNDAY[d]);
    return d > ONLY_LISTED_AFTER ? [] : [DEFAULT_CITY];
  }

  /* A Sunday that costs something other than the usual. Only the exceptions
     live here; a Sunday not listed charges the usual fee. */
  var PRICE_BY_SUNDAY = {
    '2026-10-18': 1999
  };

  /* Manav, 30 December 2026: a member pays 20% less for a Build Club, and
     Vancouver is 30 Canadian dollars. */
  var MEMBER_OFF = 20, CAD = { Vancouver: 30 };
  function feeOf(iso, city, member) {
    var cad = CAD[city], full = cad || PRICE_BY_SUNDAY[String(iso || '').slice(0, 10)] || 1499;
    return { sign: cad ? 'CA$' : '\u20b9', full: full, n: member ? Math.round(full * (100 - MEMBER_OFF) / 100) : full };
  }

  var SHOWN_BY_SUNDAY = {};
  Object.keys(BY_SUNDAY).forEach(function (d) {
    SHOWN_BY_SUNDAY[d] = [].concat(BY_SUNDAY[d]).join(' & ');
  });

  root.SMBC_CITY = {
    fallback: DEFAULT_CITY,
    bySunday: SHOWN_BY_SUNDAY,
    closedAt: function (iso) {
      return CLOSED_BY_SUNDAY[String(iso || '').slice(0, 10)] || '';
    },
    priceAt: function (iso) {
      return PRICE_BY_SUNDAY[String(iso || '').slice(0, 10)] || 0;
    },
    at: function (iso) {
      var d = String(iso || '').slice(0, 10);
      return [].concat(BY_SUNDAY[d] || citiesAt(d))[0] || '';
    },
    /* The newest Sunday that has a line and is not after `today`: the last room
       that ran. The form files "Any Sunday" there when nothing is on ahead. */
    lastRun: function (today) {
      return Object.keys(BY_SUNDAY).filter(function (d) {
        return d <= today && !CLOSED_BY_SUNDAY[d];
      }).sort().pop() || '';
    },
    fee: feeOf,
    cities: citiesAt,
    all: CITIES.slice()
  };
})(window);
