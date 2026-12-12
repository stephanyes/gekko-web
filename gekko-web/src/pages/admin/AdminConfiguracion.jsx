import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../components/AdminShell';
import AdminDialog from '../../components/AdminDialog';
import { adminApi } from '../../api/endpoints';
import { useAdmin } from '../../data/adminContext';
import {
  getGovernanceSettings,
  listGovernanceCategories,
  listGovernanceStaffAccess,
  saveGovernanceCategories,
  updateGovernanceSettings,
  updateGovernanceStaffRole,
} from '../../api/governance';
import './AdminGovernance.css';

const STAFF_ROLES = [
  'ADMIN',
  'DIRECTOR_MEDICO',
  'MEDICO',
  'RESPONSABLE_CULTIVO',
  'CADETE',
];

export default function AdminConfiguracion() {
  const {
    membershipPlans = [],
    extraGramPrice = 13000,
    wellnessPack = { precio: 60000 },
    actualizarConfigPrecios,
    actualizarPlanMembresia,
  } = useAdmin();
  const [tarifario, setTarifario] = useState({
    extraGramPrice,
    wellnessPackPrecio: wellnessPack?.precio ?? 60000,
  });
  const [planEdit, setPlanEdit] = useState(null);
  const [settings, setSettings] = useState(null);
  const [cuit, setCuit] = useState('');
  const [maxCashRetentionArs, setMaxCashRetentionArs] = useState('');
  const [categories, setCategories] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [staffStatusTarget, setStaffStatusTarget] = useState(null); // { user, nextActive }
  const [staffStatusSubmitting, setStaffStatusSubmitting] = useState(false);
  const [createStaffOpen, setCreateStaffOpen] = useState(false);
  const [createStaffSubmitting, setCreateStaffSubmitting] = useState(false);
  const [newStaffForm, setNewStaffForm] = useState({
    email: '',
    password: '',
    role: 'ADMIN',
    matriculaNacional: '',
    especialidad: '',
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      getGovernanceSettings(),
      listGovernanceCategories(),
      listGovernanceStaffAccess(),
      adminApi.listStaffUsers().catch(() => ({ users: [] })),
    ])
      .then(([s, cats, users, staffExtra]) => {
        if (!active) return;
        const extraMap = new Map(
          (staffExtra?.users || []).map((su) => [su.id, su]),
        );
        const mergedStaff = users.map((u) => {
          const extra = extraMap.get(u.id);
          return {
            ...u,
            mfaEnabled: Boolean(extra?.mfaEnabled),
            matriculaNacional: extra?.matriculaNacional || null,
          };
        });
        setSettings(s);
        setCuit(s.cuit || '');
        setMaxCashRetentionArs(
          s.maxCashRetentionArs != null ? String(s.maxCashRetentionArs) : '',
        );
        setCategories(cats);
        setStaff(mergedStaff);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'No se pudo cargar la configuración.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveEntity = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      const parsedCap = maxCashRetentionArs.trim()
        ? Number(maxCashRetentionArs)
        : null;
      const updated = await updateGovernanceSettings({
        cuit: cuit.trim() || null,
        maxCashRetentionArs: Number.isFinite(parsedCap) ? parsedCap : null,
      });
      setSettings(updated);
      setFeedback('Datos institucionales actualizados.');
    } catch (err) {
      setError(err?.message || 'No se pudieron guardar los datos institucionales.');
    }
  };

  const updateCatField = (index, field, value) => {
    setCategories((prev) =>
      prev.map((cat, idx) => (idx === index ? { ...cat, [field]: value } : cat)),
    );
  };

  const moveCategory = (index, delta) => {
    setCategories((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((c, idx) => ({ ...c, orden: idx + 1 }));
    });
  };

  const handleAddCategory = () => {
    const order = categories.length + 1;
    setCategories((prev) => [
      ...prev,
      {
        code: `CAT_${order}`,
        nombre: 'Nueva categoría',
        plural: 'Nuevas categorías',
        tipo: 'ADHERENTE',
        abonaCuota: true,
        requiereReprocann: false,
        habilitada: true,
        orden: order,
      },
    ]);
  };

  const handleSaveCategories = async () => {
    setError('');
    setFeedback('');
    try {
      const payload = categories.map((c, idx) => ({
        ...(c.id ? { id: c.id } : {}),
        code: c.code,
        nombre: c.nombre,
        plural: c.plural,
        tipo: c.tipo,
        abonaCuota: Boolean(c.abonaCuota),
        requiereReprocann: Boolean(c.requiereReprocann),
        habilitada: Boolean(c.habilitada),
        orden: idx + 1,
      }));
      const saved = await saveGovernanceCategories(payload);
      setCategories(saved);
      setFeedback(
        'Categorías guardadas. Un cambio en «Abona cuota» rige desde la próxima cuota fijada por acta.',
      );
    } catch (err) {
      setError(err?.message || 'No se pudieron guardar las categorías.');
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    setError('');
    try {
      const updated = await updateGovernanceStaffRole(userId, nextRole);
      setStaff((prev) => prev.map((u) => (u.id === userId ? { ...u, role: updated.role } : u)));
      setFeedback('Rol actualizado e invalidada la sesión anterior del usuario.');
    } catch (err) {
      setError(err?.message || 'No se pudo cambiar el rol.');
    }
  };

  const openToggleStaffStatusModal = (user, nextActive) => {
    setError('');
    setStaffStatusTarget({ user, nextActive });
  };

  const handleConfirmToggleStaffStatus = async () => {
    if (!staffStatusTarget) return;
    const { user, nextActive } = staffStatusTarget;
    setStaffStatusSubmitting(true);
    setError('');
    setFeedback('');
    try {
      await adminApi.toggleStaffUserStatus(user.id, {
        isActive: nextActive,
        motivo: nextActive
          ? 'Reactivación desde Configuración Institucional'
          : 'Baja / revocación desde Configuración Institucional',
      });
      setStaff((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, activo: nextActive } : u)),
      );
      setFeedback(
        nextActive
          ? `Acceso reactivado para ${user.email}.`
          : `Acceso revocado y sesiones cerradas al instante para ${user.email}.`,
      );
      setStaffStatusTarget(null);
    } catch (err) {
      setError(err?.message || 'No se pudo actualizar el estado del acceso.');
    } finally {
      setStaffStatusSubmitting(false);
    }
  };

  const handleCreateStaffSubmit = async (e) => {
    e.preventDefault();
    setCreateStaffSubmitting(true);
    setError('');
    setFeedback('');
    try {
      const payload = {
        email: newStaffForm.email.trim().toLowerCase(),
        password: newStaffForm.password,
        role: newStaffForm.role,
        ...(newStaffForm.matriculaNacional.trim()
          ? { matriculaNacional: newStaffForm.matriculaNacional.trim() }
          : {}),
        ...(newStaffForm.especialidad.trim()
          ? { especialidad: newStaffForm.especialidad.trim() }
          : {}),
      };
      const res = await adminApi.createStaffUser(payload);
      const created = res?.user;
      if (created) {
        setStaff((prev) => [
          ...prev,
          {
            id: created.id,
            email: created.email,
            role: created.role,
            activo: created.isActive,
            mfaEnabled: Boolean(created.mfaEnabled),
            matriculaNacional: created.matriculaNacional || null,
            isCurrentUser: false,
          },
        ]);
      }
      setCreateStaffOpen(false);
      setNewStaffForm({
        email: '',
        password: '',
        role: 'ADMIN',
        matriculaNacional: '',
        especialidad: '',
      });
      setFeedback(`Cuenta staff creada para ${payload.email} (${payload.role}).`);
    } catch (err) {
      setError(err?.message || 'No se pudo crear la cuenta staff.');
    } finally {
      setCreateStaffSubmitting(false);
    }
  };

  return (
    <AdminShell>
      <div className="gov-wrap">
        <header className="gov-header">
          <div>
            <h1>Configuración Institucional</h1>
            <p className="gov-subtitle">
              {settings?.entity?.legalName || 'GEKKO CULTIVO MEDICINAL ASOCIACIÓN CIVIL'} ·{' '}
              {settings?.entity?.jurisdiction || 'IGJ · CABA'}
            </p>
          </div>
        </header>

        {error && <div className="gov-alert-banner is-error">{error}</div>}
        {feedback && <div className="gov-alert-banner">{feedback}</div>}

        {loading ? (
          <div className="gov-card">Cargando configuración...</div>
        ) : (
          <>
            <form className="gov-card" onSubmit={handleSaveEntity}>
              <h3 className="gov-card-title">Asociación</h3>
              <div className="gov-form-grid">
                <div className="gov-field">
                  <label>Denominación</label>
                  <input disabled value={settings?.entity?.legalName || ''} />
                </div>
                <div className="gov-field">
                  <label>CUIT (ARCA)</label>
                  <input
                    placeholder="30-00000000-0"
                    value={cuit}
                    onChange={(e) => setCuit(e.target.value)}
                  />
                </div>
                <div className="gov-field">
                  <label>Jurisdicción / Correlativo IGJ</label>
                  <input
                    disabled
                    value={`${settings?.entity?.jurisdiction || 'IGJ · CABA'} · Corr. ${settings?.entity?.igjCorrelative || '2045856'}`}
                  />
                </div>
                <div className="gov-field">
                  <label>Tope efectivo en caja chica ($ ARS · Art. 19° inc. f)</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    placeholder="Ej: 250000 (fijado por CD)"
                    value={maxCashRetentionArs}
                    onChange={(e) => setMaxCashRetentionArs(e.target.value)}
                  />
                </div>
              </div>
              <div className="gov-actions">
                <button type="submit" className="gov-btn gov-btn-primary">
                  Guardar datos de la asociación
                </button>
              </div>
            </form>

            <section className="gov-card">
              <div className="gov-header">
                <div>
                  <h3 className="gov-card-title">Categorías de Asociados</h3>
                  <p className="gov-kpi-note">
                    Solo las habilitadas aparecen en Padrón IGJ y Cuota social. Un cambio en «Abona
                    cuota» rige desde la próxima cuota fijada por acta.
                  </p>
                </div>
              </div>

              <div className="gov-table-wrap">
                <table className="gov-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Plural</th>
                      <th>Tipo estatutario</th>
                      <th>Abona cuota</th>
                      <th>REPROCANN</th>
                      <th>Habilitada</th>
                      <th>Orden</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat, idx) => (
                      <tr key={cat.id || cat.code}>
                        <td>
                          <input
                            value={cat.nombre}
                            onChange={(e) => updateCatField(idx, 'nombre', e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            value={cat.plural}
                            onChange={(e) => updateCatField(idx, 'plural', e.target.value)}
                          />
                        </td>
                        <td>
                          <select
                            value={cat.tipo}
                            onChange={(e) => updateCatField(idx, 'tipo', e.target.value)}
                          >
                            <option value="ACTIVO">Activo</option>
                            <option value="ADHERENTE">Adherente</option>
                            <option value="BENEFACTOR">Benefactor</option>
                            <option value="HONORARIO">Honorario</option>
                          </select>
                        </td>
                        <td>
                          <input
                            type="checkbox"
                            checked={Boolean(cat.abonaCuota)}
                            onChange={(e) => updateCatField(idx, 'abonaCuota', e.target.checked)}
                          />
                        </td>
                        <td>
                          <input
                            type="checkbox"
                            checked={Boolean(cat.requiereReprocann)}
                            onChange={(e) =>
                              updateCatField(idx, 'requiereReprocann', e.target.checked)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="checkbox"
                            checked={Boolean(cat.habilitada)}
                            onChange={(e) => updateCatField(idx, 'habilitada', e.target.checked)}
                          />
                        </td>
                        <td>
                          <div className="gov-actions">
                            <button
                              type="button"
                              className="gov-btn"
                              disabled={idx === 0}
                              onClick={() => moveCategory(idx, -1)}
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              className="gov-btn"
                              disabled={idx === categories.length - 1}
                              onClick={() => moveCategory(idx, 1)}
                            >
                              ↓
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="gov-actions">
                <button type="button" className="gov-btn gov-btn-primary" onClick={handleSaveCategories}>
                  Guardar categorías
                </button>
                <button type="button" className="gov-btn" onClick={handleAddCategory}>
                  + Agregar categoría
                </button>
              </div>
            </section>

            <section className="gov-card">
              <div className="gov-header">
                <div>
                  <h3 className="gov-card-title">Planes Operativos &amp; Tarifario General</h3>
                  <p className="gov-kpi-note">
                    Las <strong>Categorías</strong> arriba definen la cuota social formal ante IGJ
                    (fijada en <Link to="/admin/cuota-social">Cuota social</Link>). Acá configurás
                    los planes de membresía, el precio del gramo excedente y el pack bienestar.
                  </p>
                </div>
              </div>

              <div className="gov-form-grid">
                <div className="gov-field">
                  <label>Precio gramo excedente (ARS)</label>
                  <input
                    type="number"
                    min={0}
                    value={tarifario.extraGramPrice}
                    onChange={(e) =>
                      setTarifario((p) => ({ ...p, extraGramPrice: Number(e.target.value) }))
                    }
                  />
                </div>
                <div className="gov-field">
                  <label>Pack Bienestar (ARS)</label>
                  <input
                    type="number"
                    min={0}
                    value={tarifario.wellnessPackPrecio}
                    onChange={(e) =>
                      setTarifario((p) => ({ ...p, wellnessPackPrecio: Number(e.target.value) }))
                    }
                  />
                </div>
              </div>

              {membershipPlans.length > 0 && (
                <div className="gov-table-wrap">
                  <table className="gov-table">
                    <thead>
                      <tr>
                        <th>Plan operativo</th>
                        <th>Tope mensual</th>
                        <th>Aporte mensual</th>
                        <th>Envíos / Goteros</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {membershipPlans.map((pl) => (
                        <tr key={pl.id}>
                          <td>
                            <strong>{pl.nombre}</strong>
                            {pl.descripcion && (
                              <div className="gov-kpi-note">{pl.descripcion}</div>
                            )}
                          </td>
                          <td className="gov-nowrap">{pl.gramos ?? pl.gramosTope} g</td>
                          <td className="gov-nowrap">
                            $ {Number(pl.precio ?? pl.precioMensual ?? 0).toLocaleString('es-AR')}
                          </td>
                          <td className="gov-nowrap">
                            {pl.enviosIncluidos} env. · {pl.goterosIncluidos} got.
                          </td>
                          <td className="gov-nowrap">
                            <button
                              type="button"
                              className="gov-btn gov-btn-sm"
                              onClick={() =>
                                setPlanEdit({
                                  id: pl.id,
                                  nombre: pl.nombre,
                                  gramos: pl.gramos ?? pl.gramosTope ?? 0,
                                  precio: pl.precio ?? pl.precioMensual ?? 0,
                                  enviosIncluidos: pl.enviosIncluidos ?? 0,
                                  goterosIncluidos: pl.goterosIncluidos ?? 0,
                                  descripcion: pl.descripcion ?? '',
                                })
                              }
                            >
                              Editar plan
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="gov-actions">
                <button
                  type="button"
                  className="gov-btn gov-btn-primary"
                  onClick={async () => {
                    if (!actualizarConfigPrecios) return;
                    setError('');
                    await actualizarConfigPrecios({
                      extraGramPrice: tarifario.extraGramPrice,
                      wellnessPackPrecio: tarifario.wellnessPackPrecio,
                    });
                    setFeedback('Tarifario general actualizado.');
                  }}
                >
                  Guardar tarifario general
                </button>
              </div>
            </section>

            {planEdit && (
              <div className="gov-modal-backdrop" role="dialog" aria-modal="true">
                <form
                  className="gov-modal-card"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!actualizarPlanMembresia) return;
                    await actualizarPlanMembresia(planEdit.id, planEdit);
                    setPlanEdit(null);
                    setFeedback(`Plan "${planEdit.nombre}" actualizado.`);
                  }}
                >
                  <h2 style={{ margin: 0 }}>Editar {planEdit.nombre}</h2>
                  <div className="gov-form-grid">
                    <div className="gov-field">
                      <label>Nombre</label>
                      <input
                        required
                        value={planEdit.nombre}
                        onChange={(e) => setPlanEdit((p) => ({ ...p, nombre: e.target.value }))}
                      />
                    </div>
                    <div className="gov-field">
                      <label>Tope gramos / mes</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={planEdit.gramos}
                        onChange={(e) =>
                          setPlanEdit((p) => ({ ...p, gramos: Number(e.target.value) }))
                        }
                      />
                    </div>
                    <div className="gov-field">
                      <label>Aporte mensual (ARS)</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={planEdit.precio}
                        onChange={(e) =>
                          setPlanEdit((p) => ({ ...p, precio: Number(e.target.value) }))
                        }
                      />
                    </div>
                    <div className="gov-field">
                      <label>Envíos incluidos</label>
                      <input
                        type="number"
                        min={0}
                        value={planEdit.enviosIncluidos}
                        onChange={(e) =>
                          setPlanEdit((p) => ({ ...p, enviosIncluidos: Number(e.target.value) }))
                        }
                      />
                    </div>
                    <div className="gov-field">
                      <label>Goteros incluidos</label>
                      <input
                        type="number"
                        min={0}
                        value={planEdit.goterosIncluidos}
                        onChange={(e) =>
                          setPlanEdit((p) => ({ ...p, goterosIncluidos: Number(e.target.value) }))
                        }
                      />
                    </div>
                  </div>
                  <div className="gov-field">
                    <label>Descripción</label>
                    <input
                      value={planEdit.descripcion}
                      onChange={(e) =>
                        setPlanEdit((p) => ({ ...p, descripcion: e.target.value }))
                      }
                    />
                  </div>
                  <div className="gov-actions" style={{ justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="gov-btn"
                      onClick={() => setPlanEdit(null)}
                    >
                      Cancelar
                    </button>
                    <button type="submit" className="gov-btn gov-btn-primary">
                      Guardar cambios del plan
                    </button>
                  </div>
                </form>
              </div>
            )}

            <section className="gov-card">
              <div className="gov-header">
                <div>
                  <h3 className="gov-card-title">Accesos &amp; Roles del Backoffice</h3>
                  <p className="gov-kpi-note">
                    Al desactivar una cuenta staff se invalidan sus cookies JWT y refresh tokens en el acto.
                  </p>
                </div>
                <button
                  type="button"
                  className="gov-btn gov-btn-primary"
                  onClick={() => {
                    setError('');
                    setCreateStaffOpen(true);
                  }}
                >
                  + Nuevo usuario staff
                </button>
              </div>
              <div className="gov-table-wrap">
                <table className="gov-table">
                  <thead>
                    <tr>
                      <th>Correo</th>
                      <th>Rol</th>
                      <th>2FA TOTP</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staff.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.email}</strong>
                          {u.matriculaNacional && (
                            <div className="gov-kpi-note">Matrícula: {u.matriculaNacional}</div>
                          )}
                        </td>
                        <td>
                          {u.isCurrentUser ? (
                            <span className="gov-badge gov-badge-neutral">{u.role}</span>
                          ) : (
                            <select
                              value={u.role}
                              disabled={!u.activo}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            >
                              {STAFF_ROLES.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>
                          )}
                        </td>
                        <td>
                          <span
                            className={`gov-badge ${u.mfaEnabled ? 'gov-badge-ok' : 'gov-badge-neutral'}`}
                          >
                            {u.mfaEnabled ? '2FA Activo' : 'Sin 2FA'}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`gov-badge ${u.activo ? 'gov-badge-ok' : 'gov-badge-danger'}`}
                          >
                            {u.activo ? 'Activo' : 'Desactivado'}
                          </span>
                        </td>
                        <td>
                          {u.isCurrentUser ? (
                            <span className="gov-kpi-note">
                              Es tu propio acceso: no se desactiva ni se cambia de rol desde acá.
                            </span>
                          ) : u.activo ? (
                            <button
                              type="button"
                              className="gov-btn gov-btn-danger"
                              onClick={() => openToggleStaffStatusModal(u, false)}
                            >
                              Desactivar
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="gov-btn gov-btn-primary"
                              onClick={() => openToggleStaffStatusModal(u, true)}
                            >
                              Reactivar
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <AdminDialog
          open={createStaffOpen}
          onClose={() => !createStaffSubmitting && setCreateStaffOpen(false)}
          title="Nuevo Usuario Staff del Backoffice"
        >
          <form className="admin-form-grid" onSubmit={handleCreateStaffSubmit}>
            <div className="admin-field admin-field-full">
              <label htmlFor="staff-email" className="admin-label">
                Correo institucional *
              </label>
              <input
                id="staff-email"
                type="email"
                required
                className="admin-input"
                placeholder="nombre@gekkoclub.org"
                value={newStaffForm.email}
                onChange={(e) => setNewStaffForm((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
            <div className="admin-field">
              <label htmlFor="staff-role" className="admin-label">
                Rol de acceso *
              </label>
              <select
                id="staff-role"
                className="admin-select"
                value={newStaffForm.role}
                onChange={(e) => setNewStaffForm((p) => ({ ...p, role: e.target.value }))}
              >
                {STAFF_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-field">
              <label htmlFor="staff-pass" className="admin-label">
                Contraseña inicial (mín. 8 caracteres) *
              </label>
              <input
                id="staff-pass"
                type="password"
                required
                minLength={8}
                maxLength={120}
                className="admin-input"
                value={newStaffForm.password}
                onChange={(e) => setNewStaffForm((p) => ({ ...p, password: e.target.value }))}
              />
            </div>
            {(newStaffForm.role === 'MEDICO' || newStaffForm.role === 'DIRECTOR_MEDICO') && (
              <>
                <div className="admin-field">
                  <label htmlFor="staff-mn" className="admin-label">
                    Matrícula Nacional (opcional)
                  </label>
                  <input
                    id="staff-mn"
                    type="text"
                    className="admin-input"
                    placeholder="Ej: MN 123456"
                    value={newStaffForm.matriculaNacional}
                    onChange={(e) =>
                      setNewStaffForm((p) => ({ ...p, matriculaNacional: e.target.value }))
                    }
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="staff-esp" className="admin-label">
                    Especialidad (opcional)
                  </label>
                  <input
                    id="staff-esp"
                    type="text"
                    className="admin-input"
                    placeholder="Ej: Medicina Cannábica"
                    value={newStaffForm.especialidad}
                    onChange={(e) =>
                      setNewStaffForm((p) => ({ ...p, especialidad: e.target.value }))
                    }
                  />
                </div>
              </>
            )}
            <div className="admin-dialog-actions">
              <button
                type="button"
                className="admin-btn admin-btn-outline"
                disabled={createStaffSubmitting}
                onClick={() => setCreateStaffOpen(false)}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="admin-btn admin-btn-primary"
                disabled={createStaffSubmitting}
              >
                {createStaffSubmitting ? 'Creando...' : 'Crear cuenta staff'}
              </button>
            </div>
          </form>
        </AdminDialog>

        <AdminDialog
          open={Boolean(staffStatusTarget)}
          onClose={() => !staffStatusSubmitting && setStaffStatusTarget(null)}
          title={
            staffStatusTarget?.nextActive
              ? 'Reactivar Acceso Staff'
              : 'Desactivar Acceso Staff'
          }
        >
          {staffStatusTarget && (
            <div className="admin-form-grid">
              <div className="admin-danger-callout admin-field-full">
                <strong>
                  {staffStatusTarget.nextActive
                    ? `¿Reactivar el acceso de ${staffStatusTarget.user.email}?`
                    : `¿Desactivar y revocar las sesiones activas de ${staffStatusTarget.user.email}?`}
                </strong>
                <ul className="admin-danger-callout-list">
                  <li>
                    {staffStatusTarget.nextActive
                      ? 'Podrá volver a iniciar sesión con su rol asignado.'
                      : 'Se invalidarán sus cookies JWT y refresh tokens en el acto.'}
                  </li>
                </ul>
              </div>
              <div className="admin-dialog-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-outline"
                  disabled={staffStatusSubmitting}
                  onClick={() => setStaffStatusTarget(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-primary"
                  disabled={staffStatusSubmitting}
                  onClick={handleConfirmToggleStaffStatus}
                >
                  {staffStatusSubmitting
                    ? 'Actualizando...'
                    : staffStatusTarget.nextActive
                      ? 'Confirmar reactivación'
                      : 'Confirmar desactivación'}
                </button>
              </div>
            </div>
          )}
        </AdminDialog>
      </div>
    </AdminShell>
  );
}
