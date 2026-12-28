/* ── Where the room is, Sunday by Sunday ──────────────────────────────
   The city belongs to the Sunday, not to the club. Every Sunday a page
   can show gets a line here, including the ones in Ahmedabad. An untagged
   date reads as "the usual place", and there is no usual place any more.

   Dates are YYYY-MM-DD, the same shape the date tiles and the CRM use.
   The tiles, the tick box, the row that reaches the CRM and the seat page
   all read this one table, so a city can never be right in one place and
   wrong in another. That is the whole reason it lives in its own file.

   DEFAULT_CITY is only the net under a Sunday nobody has filled in yet.
   Add the real line before that Sunday is four weeks out and visible.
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
    '2026-12-27': 'Ahmedabad'
  };

  /* Manav, 2026-11-04: no room on 8 November, it is Diwali. A Sunday here
     is left off the apply form and the calendar, whatever the CRM says. */
  var CLOSED_BY_SUNDAY = {
    '2026-11-08': 'Diwali break',
    /* Manav, 29 December 2026: "Nothing that day." */
    '2027-01-03': 'No Build Club'
  };

  /* Manav, 2026-11-04: Sundays after this one do not name a city in public.
     The lines above and below stay as the plan. To name them again, move this
     date. Moved to 27 December on 2026-11-16, when he gave the city for every
     Sunday up to then. */
  var CITY_SHOWN_UNTIL = '2026-12-27';

  /* Sundays that run in more than one city at once. Manav's plan, set
     2026-10-22: from December every city runs every other Sunday, in two
     pairs, three times each; from 17 January all four run every Sunday.

     The December pairs were dropped 2026-11-16: he named one city per
     Sunday through 27 December, so only January stays as a pair.

     Kept apart from BY_SUNDAY on purpose. The Sunday form, the seat page
     and the away-dates row all read one city per Sunday through at(), and
     a two-city value there would print "Ahmedabad,Surat" into a tick box.
     Readers that can show several cities call cities(iso) instead. Until
     the Sunday form can ask which of two cities, at() returns the first. */
  var CITIES = ['Ahmedabad', 'Surat', 'Jaipur', 'Mumbai'];
  var EVERY_CITY_FROM = '2027-01-17';
  var PAIRS_BY_SUNDAY = {
    '2027-01-03': ['Ahmedabad', 'Surat'],
    '2027-01-10': ['Jaipur', 'Mumbai']
  };

  function citiesAt(iso) {
    var d = String(iso || '').slice(0, 10);
    if (CLOSED_BY_SUNDAY[d] || d > CITY_SHOWN_UNTIL) return [];
    if (d >= EVERY_CITY_FROM) return CITIES.slice();
    if (PAIRS_BY_SUNDAY[d]) return PAIRS_BY_SUNDAY[d].slice();
    return [BY_SUNDAY[d] || DEFAULT_CITY];
  }

  /* A Sunday that costs something other than the usual. Only the exceptions
     live here; a Sunday not listed charges the usual fee. */
  var PRICE_BY_SUNDAY = {
    '2026-10-18': 1999
  };

  var SHOWN_BY_SUNDAY = {};
  Object.keys(BY_SUNDAY).forEach(function (d) {
    if (d <= CITY_SHOWN_UNTIL) SHOWN_BY_SUNDAY[d] = BY_SUNDAY[d];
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
      if (d > CITY_SHOWN_UNTIL) return '';
      return BY_SUNDAY[d] || citiesAt(d)[0] || '';
    },
    cities: citiesAt,
    all: CITIES.slice()
  };
})(window);
