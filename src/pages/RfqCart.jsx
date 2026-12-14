import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { submitQuote } from '../api';
import { trackFunnel } from '../track';
import ProductImage from '../components/ProductImage';
import QtyControl from '../components/QtyControl';

const FIELDS = ['company', 'name', 'country', 'state', 'city', 'email', 'mobile', 'specification'];

const TRANSPORT_MODES = [
  { value: 'Road', labelKey: 'logistics.mode.road' },
  { value: 'Rail', labelKey: 'logistics.mode.rail' },
  { value: 'Air', labelKey: 'logistics.mode.air' },
  { value: 'Sea', labelKey: 'logistics.mode.sea' },
  { value: 'Courier', labelKey: 'logistics.mode.courier' },
  { value: 'Customer pickup', labelKey: 'logistics.mode.pickup' },
];

const EMPTY_DELIVERY = {
  address: '',
  landmark: '',
  location: '',
  mode_of_transport: '',
  preferred_delivery_date: '',
  notes: '',
};

export default function RfqCart() {
  const { t } = useLanguage();
  const {
    cart,
    updateCartQty,
    updateCartNote,
    removeFromCart,
    clearCart,
    cartTotals,
    validateCartMoq,
  } = useCart();
  const { toast } = useToast();
  const [submitResult, setSubmitResult] = useState(null);
  const [form, setForm] = useState({
    company: '',
    name: '',
    country: '',
    state: '',
    city: '',
    email: '',
    mobile: '',
    specification: '',
  });
  const [delivery, setDelivery] = useState(EMPTY_DELIVERY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const totals = cartTotals();
  const moqOk = validateCartMoq();

  if (submitResult) {
    const { ref, lead_id: leadId } = submitResult;
    return (
      <>
        <div className="page-head">
          <div className="container">
            <nav className="breadcrumb">
              <Link to="/">{t('nav.home')}</Link>
              <span className="sep">/</span>
              <span>{t('cart.title')}</span>
            </nav>
          </div>
        </div>
        <div className="container">
          <div className="success-panel">
            <div className="success-icon">✓</div>
            <h2>{t('success.title')}</h2>
            <p>{t('success.body')}</p>
            <div className="ref-stack">
              {ref && <div className="ref">Ref: {ref}</div>}
              {leadId && <div className="ref">Lead ID: {leadId}</div>}
            </div>
            <p className="success-note">{t('success.step2.note')}</p>
            <div className="success-actions">
              <Link to="/catalog" className="btn btn-primary">
                {t('success.back')}
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: false }));
  };

  const setDeliveryField = (key, value) => {
    setDelivery((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cart.length) {
      toast(t('cart.empty'), 'error');
      return;
    }
    if (!moqOk) {
      toast(t('toast.moq'), 'error');
      return;
    }

    const nextErrors = {};
    let ok = true;
    FIELDS.forEach((f) => {
      const val = (form[f] || '').trim();
      let valid = val.length > 0;
      if (f === 'email' && valid) valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      nextErrors[f] = !valid;
      if (!valid) ok = false;
    });
    setErrors(nextErrors);
    if (!ok) {
      toast(t('form.fill'), 'error');
      return;
    }

    setSubmitting(true);
    try {
      const contact = Object.fromEntries(
        ['company', 'name', 'country', 'state', 'city', 'email', 'mobile'].map((f) => [f, form[f].trim()]),
      );
      const result = await submitQuote({
        contact,
        specification: form.specification.trim(),
        delivery: {
          address: delivery.address.trim(),
          landmark: delivery.landmark.trim(),
          location: delivery.location.trim(),
          mode_of_transport: delivery.mode_of_transport.trim(),
          preferred_delivery_date: delivery.preferred_delivery_date,
          notes: delivery.notes.trim(),
        },
        items: cart.map((i) => ({ ...i })),
        totals,
      });
      clearCart();
      setSubmitResult({ ref: result.ref, lead_id: result.lead_id });
      toast('RFQ submitted', 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      trackFunnel('rfq_submit_failed', { path: '/rfq-cart', items: cart.length });
      toast('Submit failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div className="container">
          <nav className="breadcrumb">
            <Link to="/">{t('nav.home')}</Link>
            <span className="sep">/</span>
            <span>{t('cart.title')}</span>
          </nav>
          <h1>{t('cart.title')}</h1>
          <p className="sub">
            {totals.items} line item(s) · {totals.units} units
          </p>
        </div>
      </div>
      <div className="container">
        <div className="cart-layout">
          <div className="cart-items">
            {cart.length === 0 ? (
              <div className="empty-cart">
                <h3>{t('cart.empty')}</h3>
                <p>{t('cart.empty.sub')}</p>
                <Link to="/catalog" className="btn btn-primary">
                  {t('cart.browse')}
                </Link>
              </div>
            ) : (
              cart.map((item) => {
                const below = item.qty < item.moq;
                return (
                  <div className="cart-item" key={item.productId}>
                    <div className="cart-item-img">
                      <ProductImage src={item.image} alt={item.name} />
                    </div>
                    <div>
                      <h3>
                        <Link to={`/product/${item.productId}`}>{item.name}</Link>
                      </h3>
                      <div className="meta">
                        {item.unit} · {t('moq')} {item.moq}
                        {below && (
                          <span style={{ color: 'var(--danger)' }}>
                            {' '}
                            {t('below.moq')}
                          </span>
                        )}
                      </div>
                      <div className="cart-item-actions">
                        <QtyControl
                          value={item.qty}
                          min={item.moq}
                          step={item.lotSize}
                          size="sm"
                          onChange={(q) => {
                            if (q < item.moq) {
                              toast(`${t('toast.moq')} (${item.moq})`, 'error');
                              return;
                            }
                            updateCartQty(item.productId, q);
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => removeFromCart(item.productId)}
                        >
                          {t('remove')}
                        </button>
                      </div>
                      <label className="cart-line-note">
                        <span>{t('form.lineNote')}</span>
                        <input
                          type="text"
                          value={item.note || ''}
                          placeholder={t('form.lineNote.ph')}
                          onChange={(event) => updateCartNote(item.productId, event.target.value)}
                        />
                      </label>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="card rfq-form-card">
            <h3>{t('form.title')}</h3>
            <p className="form-lead">{t('form.lead')}</p>
            {cart.length === 0 ? (
              <p className="form-lead">{t('add.products.form')}</p>
            ) : (
              <>
                <div className="cart-summary">
                  <div className="row">
                    <span>{t('summary.items')}</span>
                    <strong>{totals.items}</strong>
                  </div>
                  <div className="row">
                    <span>{t('summary.units')}</span>
                    <strong>{totals.units}</strong>
                  </div>
                  <p className="note">{t('summary.note')}</p>
                </div>
                <form onSubmit={handleSubmit} noValidate>
                  <div className="form-grid">
                    <div className="form-group full">
                      <label>
                        {t('form.company')} <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        name="organization"
                        autoComplete="organization"
                        placeholder={t('form.company.ph')}
                        value={form.company}
                        className={errors.company ? 'error' : ''}
                        onChange={(e) => setField('company', e.target.value)}
                      />
                      {errors.company && (
                        <span className="form-error show">{t('form.required')}</span>
                      )}
                    </div>
                    <div className="form-group full">
                      <label>
                        {t('form.name')} <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        autoComplete="name"
                        value={form.name}
                        className={errors.name ? 'error' : ''}
                        onChange={(e) => setField('name', e.target.value)}
                      />
                      {errors.name && (
                        <span className="form-error show">{t('form.required')}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label>
                        {t('form.country')} <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        name="country"
                        autoComplete="country-name"
                        placeholder="e.g. Japan"
                        value={form.country}
                        className={errors.country ? 'error' : ''}
                        onChange={(e) => setField('country', e.target.value)}
                      />
                      {errors.country && (
                        <span className="form-error show">{t('form.required')}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label>
                        {t('form.state')} <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        name="state"
                        autoComplete="address-level1"
                        value={form.state}
                        className={errors.state ? 'error' : ''}
                        onChange={(e) => setField('state', e.target.value)}
                      />
                      {errors.state && (
                        <span className="form-error show">{t('form.required')}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label>
                        {t('form.city')} <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        name="city"
                        autoComplete="address-level2"
                        value={form.city}
                        className={errors.city ? 'error' : ''}
                        onChange={(e) => setField('city', e.target.value)}
                      />
                      {errors.city && (
                        <span className="form-error show">{t('form.required')}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label>
                        {t('form.email')} <span className="req">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        value={form.email}
                        className={errors.email ? 'error' : ''}
                        onChange={(e) => setField('email', e.target.value)}
                      />
                      {errors.email && (
                        <span className="form-error show">{t('form.required')}</span>
                      )}
                    </div>
                    <div className="form-group full">
                      <label>
                        {t('form.mobile')} <span className="req">*</span>
                      </label>
                      <input
                        type="tel"
                        name="mobile"
                        autoComplete="tel"
                        placeholder="+81 …"
                        value={form.mobile}
                        className={errors.mobile ? 'error' : ''}
                        onChange={(e) => setField('mobile', e.target.value)}
                      />
                      {errors.mobile && (
                        <span className="form-error show">{t('form.required')}</span>
                      )}
                    </div>
                    <div className="form-group full">
                      <label>
                        {t('form.specification')} <span className="req">*</span>
                      </label>
                      <textarea
                        name="specification"
                        rows={4}
                        placeholder={t('form.specification.ph')}
                        value={form.specification}
                        className={errors.specification ? 'error' : ''}
                        onChange={(e) => setField('specification', e.target.value)}
                      />
                      {errors.specification && (
                        <span className="form-error show">{t('form.required')}</span>
                      )}
                    </div>
                  </div>
                  <fieldset className="rfq-delivery">
                    <legend>{t('form.delivery')}</legend>
                    <p className="form-lead">{t('form.delivery.lead')}</p>
                    <div className="form-grid">
                      <div className="form-group full">
                        <label htmlFor="rfq-address">{t('logistics.address')}</label>
                        <textarea
                          id="rfq-address"
                          name="address"
                          rows={2}
                          autoComplete="street-address"
                          placeholder={t('logistics.address.ph')}
                          value={delivery.address}
                          onChange={(e) => setDeliveryField('address', e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="rfq-landmark">{t('logistics.landmark')}</label>
                        <input
                          id="rfq-landmark"
                          type="text"
                          placeholder={t('logistics.landmark.ph')}
                          value={delivery.landmark}
                          onChange={(e) => setDeliveryField('landmark', e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="rfq-location">{t('logistics.location')}</label>
                        <input
                          id="rfq-location"
                          type="text"
                          placeholder={t('logistics.location.ph')}
                          value={delivery.location}
                          onChange={(e) => setDeliveryField('location', e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="rfq-mode">{t('logistics.mode')}</label>
                        <select
                          id="rfq-mode"
                          value={delivery.mode_of_transport}
                          onChange={(e) => setDeliveryField('mode_of_transport', e.target.value)}
                        >
                          <option value="">{t('logistics.mode.placeholder')}</option>
                          {TRANSPORT_MODES.map((mode) => (
                            <option key={mode.value} value={mode.value}>
                              {t(mode.labelKey)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label htmlFor="rfq-date">{t('logistics.date')}</label>
                        <input
                          id="rfq-date"
                          type="date"
                          value={delivery.preferred_delivery_date}
                          onChange={(e) => setDeliveryField('preferred_delivery_date', e.target.value)}
                        />
                      </div>
                      <div className="form-group full">
                        <label htmlFor="rfq-notes">{t('logistics.notes')}</label>
                        <textarea
                          id="rfq-notes"
                          rows={3}
                          placeholder={t('logistics.notes.ph')}
                          value={delivery.notes}
                          onChange={(e) => setDeliveryField('notes', e.target.value)}
                        />
                      </div>
                    </div>
                  </fieldset>
                  <button
                    type="submit"
                    className="btn btn-primary btn-lg btn-block"
                    style={{ marginTop: '1.25rem' }}
                    disabled={!moqOk || submitting}
                  >
                    {t('form.submit')}
                  </button>
                  {!moqOk && (
                    <p className="moq-hint error" style={{ marginTop: '0.75rem' }}>
                      {t('fix.moq')}
                    </p>
                  )}
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
