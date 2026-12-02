import React, { useEffect, useState } from 'react';
import { Check, Copy, FileText, Lock, ShieldCheck, Upload, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { RevealSection, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

export const StudentOffersPage: React.FC = () => {
  const { navigate } = useStore();

  return (
    <div className="bg-[#FFFFFF]">
      {/* Hero */}
      <section className="bg-[#1F0E06] text-[#FFFFFF]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold text-[#C6E385] tracking-wide">
              TR1ILD (Trill D) Campus Program · Ages 15–22
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-tight text-balance">
              20%–30% OFF Every Drop for Verified Students.
            </h1>
            <p className="text-base text-[#E8DCCB] leading-relaxed max-w-xl">
              Eligible school, college, and institute students aged 15–22 can verify their student
              ID card online to receive a personal 20%–30% discount code after admin verification.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/student-verification')}
                className="px-7 py-3.5 bg-[#C6E385] text-[#1F0E06] text-xs sm:text-sm font-extrabold tracking-wide hover:bg-[#d7ee9f]"
              >
                Verify Your Student ID
              </button>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="px-6 py-3.5 border border-[#E8DCCB]/35 text-[#FFFFFF] text-xs sm:text-sm font-bold hover:bg-[#FFFFFF]/10"
              >
                Browse Collections
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FFFFFF]/5 border border-[#E8DCCB]/20 p-7 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#C6E385]">
              How Student Verification Works
            </h2>
            <ol className="space-y-3 text-sm text-[#E8DCCB]/90">
              <li className="flex gap-3">
                <span className="font-mono-num font-bold text-[#C6E385]">01.</span>
                <span>Submit your name, age (15–22), school/college/institute name, and student ID photo or PDF.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono-num font-bold text-[#C6E385]">02.</span>
                <span>Our Kochi team reviews your ID card securely—discounts are never auto-issued without admin verification.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono-num font-bold text-[#C6E385]">03.</span>
                <span>Once approved, unlock your personal 20%–30% discount code valid on ₹399 & ₹499 tees.</span>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* Eligibility & Privacy */}
      <RevealSection className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StaggerItem>
            <div className="p-6 h-full border border-[#1F0E06]/12 bg-[#FAF7F2] space-y-2">
              <ShieldCheck className="w-6 h-6 text-[#1F0E06]" />
              <h3 className="font-display text-lg font-bold text-[#1F0E06]">Who Is Eligible?</h3>
              <p className="text-sm text-[#1F0E06]/75 leading-relaxed">
                Students aged 15–22 currently enrolled in a valid school, higher secondary (+1/+2),
                college, university, or training institute.
              </p>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="p-6 h-full border border-[#1F0E06]/12 bg-[#FAF7F2] space-y-2">
              <Lock className="w-6 h-6 text-[#1F0E06]" />
              <h3 className="font-display text-lg font-bold text-[#1F0E06]">Private Document Vault</h3>
              <p className="text-sm text-[#1F0E06]/75 leading-relaxed">
                Uploaded student ID cards are stored in private server storage—never exposed via
                public URLs and accessible only to authorized TR1ILD (Trill D) administrators.
              </p>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="p-6 h-full border border-[#1F0E06]/12 bg-[#FAF7F2] space-y-2">
              <Check className="w-6 h-6 text-[#1F0E06]" />
              <h3 className="font-display text-lg font-bold text-[#1F0E06]">Personal Discount Code</h3>
              <p className="text-sm text-[#1F0E06]/75 leading-relaxed">
                Approved students receive a personal 20%–30% off code usable across ₹399 and ₹499 drops
                within its configured validity and usage limits.
              </p>
            </div>
          </StaggerItem>
        </StaggerGrid>
      </RevealSection>
    </div>
  );
};

export const StudentVerificationPage: React.FC = () => {
  const { apiFetch, user, notify, navigate } = useStore();
  const [fullName, setFullName] = useState(user?.name || '');
  const [age, setAge] = useState('19');
  const [institutionType, setInstitutionType] = useState<'School' | 'College' | 'Institute'>('College');
  const [institution, setInstitution] = useState('');
  const [course, setCourse] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idPreviewUrl, setIdPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<any>(null);

  // Status Checker
  const [lookupEmail, setLookupEmail] = useState(user?.email || '');
  const [lookupResult, setLookupResult] = useState<any>(null);
  const [lookupError, setLookupError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (!idFile || !idFile.type.startsWith('image/')) {
      setIdPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(idFile);
    setIdPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [idFile]);

  const checkStatusForEmail = async (targetEmail: string) => {
    setLookupError('');
    setLookupResult(null);
    if (!targetEmail.trim()) return;
    try {
      const res = await fetch(
        `/api/student-verifications/status?email=${encodeURIComponent(targetEmail.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'No record found');
      } else {
        setLookupResult(data.verification);
      }
    } catch {
      setLookupError('Unable to check verification status right now');
    }
  };

  useEffect(() => {
    if (user?.email) {
      checkStatusForEmail(user.email);
    }
  }, [user?.email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAge = Number(age);
    if (Number.isNaN(numAge) || numAge < 15 || numAge > 22) {
      notify('Student offers are valid strictly for ages 15 to 22.', 'error');
      return;
    }
    if (!idFile) {
      notify('Please upload your valid student ID card (JPG, PNG, WebP, or PDF).', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('fullName', fullName);
      formData.append('age', age);
      formData.append('institution', `${institutionType}: ${institution.trim()}`);
      formData.append('course', course);
      formData.append('email', email);
      formData.append('phone', phone);
      formData.append('idDocument', idFile);

      const res = await apiFetch('/api/student-verifications', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'Submission failed', 'error');
      } else {
        setSubmittedRecord(data.verification);
        setLookupEmail(email);
        setLookupResult(data.verification);
        notify('Student ID card submitted for admin verification!', 'success');
      }
    } catch {
      notify('Network error submitting student verification', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    await checkStatusForEmail(lookupEmail);
  };

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    notify(`Copied student code ${code}`, 'success');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="bg-[#FFFFFF]">
      <div className="bg-[#FAF7F2] border-b border-[#1F0E06]/10">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-2">
          <p className="text-xs font-semibold text-[#1F0E06]/60">
            TR1ILD (Trill D) Student Offers · 20%–30% Off · Ages 15–22
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F0E06]">
            Student ID Card Verification
          </h1>
          <p className="text-sm sm:text-base text-[#1F0E06]/75 max-w-2xl">
            Eligible school, college, and institute students aged 15–22 can upload a valid student
            ID card below to receive a personal 20%–30% discount code after admin verification.
          </p>
        </div>
      </div>

      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Verification Form */}
        <div className="lg:col-span-7">
          {submittedRecord ? (
            <div className="p-8 border border-[#1F0E06]/15 bg-[#FAF7F2] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#1F0E06]/65">
                  Submission #{submittedRecord.id} Recorded
                </p>
                <span className="px-2.5 py-0.5 bg-[#E8DCCB] text-[#1F0E06] text-[11px] font-bold uppercase">
                  Pending Admin Review
                </span>
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#1F0E06]">
                Student ID Submitted for Verification
              </h2>
              <p className="text-sm text-[#1F0E06]/80 leading-relaxed">
                Thank you, <strong>{submittedRecord.fullName}</strong> (Age {submittedRecord.age}).
                Your student ID from <strong>{submittedRecord.institution}</strong> has been stored
                in private admin-only storage. Discounts are never issued automatically—once an
                authorized TR1ILD (Trill D) admin verifies your ID card, your personal{' '}
                <strong>20%–30% coupon code</strong> will unlock in the Status Checker on the right.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="px-6 py-3 bg-[#1F0E06] text-[#C6E385] text-xs font-bold"
                >
                  Browse ₹399 & ₹499 Tees
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRecord(null);
                    setIdFile(null);
                  }}
                  className="px-5 py-3 border border-[#1F0E06]/25 text-xs font-bold text-[#1F0E06]"
                >
                  Submit Another ID
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-6 sm:p-8 border border-[#1F0E06]/15 bg-[#FFFFFF] space-y-5"
            >
              <h2 className="font-display text-xl font-extrabold text-[#1F0E06]">
                Student Registration & ID Upload
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1F0E06] mb-1.5">
                    Full Name (as on Student ID) *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Adithyan Menon"
                    className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm focus:outline-none focus:border-[#1F0E06]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1F0E06] mb-1.5">
                    Age (15–22 eligible) *
                  </label>
                  <input
                    type="number"
                    required
                    min={15}
                    max={22}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm font-mono-num focus:outline-none focus:border-[#1F0E06]"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-[#1F0E06] mb-1.5">
                  Institution Type *
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['School', 'College', 'Institute'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setInstitutionType(type)}
                      className={`py-2 px-3 text-xs font-bold border transition-colors ${
                        institutionType === type
                          ? 'bg-[#1F0E06] text-[#C6E385] border-[#1F0E06]'
                          : 'bg-[#FFFFFF] text-[#1F0E06] border-[#1F0E06]/25 hover:border-[#1F0E06]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1F0E06] mb-1.5">
                    {institutionType} Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder={
                      institutionType === 'School'
                        ? 'e.g. Govt. HSS Ernakulam'
                        : institutionType === 'Institute'
                        ? 'e.g. NIFT Kannur / Govt. Polytechnic'
                        : "e.g. CUSAT / St. Teresa's / NITC"
                    }
                    className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm focus:outline-none focus:border-[#1F0E06]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1F0E06] mb-1.5">
                    Class / Course & Year
                  </label>
                  <input
                    type="text"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    placeholder="e.g. +2 Science / B.Tech 2nd Year"
                    className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm focus:outline-none focus:border-[#1F0E06]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1F0E06] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@college.edu"
                    className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm focus:outline-none focus:border-[#1F0E06]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1F0E06] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 99952 XXXXX"
                    className="w-full px-3.5 py-2.5 border border-[#1F0E06]/25 text-sm font-mono-num focus:outline-none focus:border-[#1F0E06]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F0E06] mb-1.5">
                  Upload Valid Student ID Card (JPG, PNG, WebP, or PDF · Max 5MB) *
                </label>

                {idFile ? (
                  <div className="p-4 border border-[#1F0E06]/25 bg-[#FAF7F2] space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 shrink-0 text-[#1F0E06]" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1F0E06] truncate">{idFile.name}</p>
                          <p className="text-[11px] font-mono-num text-[#1F0E06]/60">
                            {(idFile.size / 1024).toFixed(0)} KB · Ready for secure upload
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIdFile(null)}
                        aria-label="Remove uploaded ID file"
                        className="p-1.5 border border-[#1F0E06]/20 hover:bg-[#FFFFFF]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {idPreviewUrl && (
                      <div className="border border-[#1F0E06]/15 bg-[#FFFFFF] p-2">
                        <img
                          src={idPreviewUrl}
                          alt="Student ID preview"
                          className="max-h-48 mx-auto object-contain"
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#1F0E06]/25 bg-[#FAF7F2] hover:border-[#1F0E06] cursor-pointer transition-colors">
                    <Upload className="w-6 h-6 text-[#1F0E06]/70 mb-2" />
                    <span className="text-sm font-semibold text-[#1F0E06]">
                      Choose Student ID Card Photo or PDF
                    </span>
                    <span className="text-xs text-[#1F0E06]/60 mt-1">
                      Stored securely in private admin-only storage
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={(e) => setIdFile(e.target.files?.[0] || null)}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <div className="p-4 bg-[#E8DCCB]/45 border border-[#1F0E06]/10 text-xs text-[#1F0E06]/80 space-y-1">
                <p className="font-bold text-[#1F0E06] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> Data Privacy Guarantee
                </p>
                <p>
                  Your ID card is strictly used to confirm age (15–22) and active school, college,
                  or institute enrollment. It is never shared publicly and is accessible only to
                  authorized TR1ILD (Trill D) administrators.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 bg-[#1F0E06] text-[#C6E385] text-xs sm:text-sm font-extrabold tracking-wide hover:bg-[#331B0E] disabled:opacity-50"
              >
                {submitting ? 'Uploading Securely...' : 'Submit Student ID for Verification'}
              </button>
            </form>
          )}
        </div>

        {/* Right: Live Verification Status Lookup */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 sm:p-8 bg-[#FAF7F2] border border-[#1F0E06]/15 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-[#1F0E06]">
              Check Verification Status
            </h2>
            <p className="text-sm text-[#1F0E06]/70">
              Already applied? Enter your submitted email to check admin approval and view your
              personal 20%–30% student discount code.
            </p>
            <form onSubmit={handleCheckStatus} className="flex gap-2">
              <input
                type="email"
                required
                value={lookupEmail}
                onChange={(e) => setLookupEmail(e.target.value)}
                placeholder="student@college.edu"
                className="flex-1 px-3.5 py-2.5 bg-[#FFFFFF] border border-[#1F0E06]/25 text-sm focus:outline-none focus:border-[#1F0E06]"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#1F0E06] text-[#C6E385] text-xs font-bold shrink-0"
              >
                Check
              </button>
            </form>

            {lookupError && <p className="text-xs text-[#9B2C2C] font-semibold">{lookupError}</p>}

            {lookupResult && (
              <div className="p-4 bg-[#FFFFFF] border border-[#1F0E06]/15 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#1F0E06]">
                    {lookupResult.fullName} (Age {lookupResult.age})
                  </span>
                  <span
                    className={`px-2 py-0.5 font-bold uppercase ${
                      lookupResult.status === 'approved'
                        ? 'bg-[#C6E385] text-[#1F0E06]'
                        : lookupResult.status === 'rejected'
                        ? 'bg-[#1F0E06] text-[#FFFFFF]'
                        : 'bg-[#E8DCCB] text-[#1F0E06]'
                    }`}
                  >
                    {lookupResult.status}
                  </span>
                </div>
                <p className="text-xs text-[#1F0E06]/70">{lookupResult.institution}</p>

                {lookupResult.status === 'approved' && lookupResult.couponCode && (
                  <div className="p-3.5 bg-[#1F0E06] text-[#FFFFFF] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] text-[#E8DCCB]">
                          Personal Student Code ({lookupResult.discountPercent}% OFF):
                        </p>
                        <p className="font-mono-num text-base font-extrabold text-[#C6E385] mt-0.5">
                          {lookupResult.couponCode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyCoupon(lookupResult.couponCode)}
                        className="px-3 py-1.5 bg-[#C6E385] text-[#1F0E06] text-[11px] font-bold inline-flex items-center gap-1 hover:bg-[#d8ef9f]"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {copiedCode ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    {(lookupResult.couponMaxUses || lookupResult.couponExpiresAt) && (
                      <div className="pt-2 border-t border-[#E8DCCB]/15 text-[11px] text-[#E8DCCB]/85 flex flex-wrap justify-between gap-2 font-mono-num">
                        {lookupResult.couponMaxUses && (
                          <span>
                            Uses left:{' '}
                            {Math.max(
                              0,
                              lookupResult.couponMaxUses - (lookupResult.couponUsedCount || 0)
                            )}
                            /{lookupResult.couponMaxUses}
                          </span>
                        )}
                        {lookupResult.couponExpiresAt && (
                          <span>
                            Valid till:{' '}
                            {new Date(lookupResult.couponExpiresAt).toLocaleDateString('en-IN')}
                          </span>
                        )}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate('/shop')}
                      className="w-full py-2 bg-[#FFFFFF]/10 border border-[#E8DCCB]/25 text-xs font-bold text-[#FFFFFF] hover:bg-[#FFFFFF]/20"
                    >
                      Use Code on ₹399 & ₹499 Tees
                    </button>
                  </div>
                )}

                {lookupResult.status === 'pending' && (
                  <p className="text-xs text-[#1F0E06]/70">
                    Your ID card is awaiting review by a TR1ILD (Trill D) administrator. Check back
                    shortly for your personal 20%–30% code.
                  </p>
                )}

                {lookupResult.adminNotes && (
                  <p className="text-xs text-[#1F0E06]/75">Admin Note: {lookupResult.adminNotes}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
