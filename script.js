(function () {
  var krwInput = document.getElementById('krw');
  var usdEl = document.getElementById('usd');
  var egpEl = document.getElementById('egp');
  var ratesEl = document.getElementById('rates');
  var updatedEl = document.getElementById('updated');

  var rateKrwToUsd = null;
  var rateKrwToEgp = null;
  var rateUsdToEgp = null;

  function fmt(n, decimals) {
    return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  function convert() {
    if (rateKrwToUsd === null) return;
    var krw = parseFloat(krwInput.value);
    if (isNaN(krw) || krw < 0) {
      usdEl.textContent = '—';
      egpEl.textContent = '—';
      return;
    }
    var usd = krw * rateKrwToUsd;
    var egp = krw * rateKrwToEgp;
    usdEl.textContent = '$ ' + fmt(usd, 2);
    egpEl.textContent = fmt(egp, 2) + ' ج.م';
  }

  function showRates(updateUtc) {
    ratesEl.textContent =
      '1 KRW = ' + rateKrwToUsd.toFixed(6) + ' USD   |   1 USD = ' + rateUsdToEgp.toFixed(2) + ' EGP';
    var d = new Date(updateUtc);
    updatedEl.textContent = 'آخر تحديث للأسعار: ' +
      d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function applyRates(usd, egp, updateUtc) {
    rateKrwToUsd = usd;
    rateKrwToEgp = egp;
    rateUsdToEgp = egp / usd;
    showRates(updateUtc);
    convert();
  }

  krwInput.addEventListener('input', convert);

  fetch('https://open.er-api.com/v6/latest/KRW')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data && data.result === 'success' && data.rates && data.rates.USD && data.rates.EGP) {
        applyRates(data.rates.USD, data.rates.EGP, data.time_last_update_utc);
      } else {
        throw new Error('bad response');
      }
    })
    .catch(function () {
      updatedEl.textContent = 'تعذر تحميل الأسعار الآن. تحقق من الاتصال وأعد تحميل الصفحة.';
    });
})();
