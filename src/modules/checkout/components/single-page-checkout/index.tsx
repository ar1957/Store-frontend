/**
 * Single-page checkout
 * File: src/modules/checkout/components/single-page-checkout/index.tsx
 */
"use client"

import { Radio, RadioGroup } from "@headlessui/react"
import { isStripeLike, isPaypal, paymentInfoMap } from "@lib/constants"
import { initiatePaymentSession, setShippingMethod, saveShippingAddress, retrieveCart } from "@lib/data/cart"
import { calculatePriceForShippingOption } from "@lib/data/fulfillment"
import { convertToLocale } from "@lib/util/money"
import { Loader } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { clx, useToggleState } from "@medusajs/ui"
import ErrorMessage from "@modules/checkout/components/error-message"
import PaymentButton from "@modules/checkout/components/payment-button"
import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
import { StripeCardContainer, AuthorizeNetCardContainer, AuthorizeNetCardData } from "@modules/checkout/components/payment-container"
import MedusaRadio from "@modules/common/components/radio"
import ShippingAddress from "@modules/checkout/components/shipping-address"
import BillingAddress from "@modules/checkout/components/billing_address"
import compareAddresses from "@lib/util/compare-addresses"
import { hasPoBoxAddress } from "@lib/util/po-box"
import EligibilityModal from "@modules/products/components/eligibility-modal"
import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useStripe } from "@stripe/react-stripe-js"

type Props = {
  cart: HttpTypes.StoreCart
  customer: HttpTypes.StoreCustomer | null
  availableShippingMethods: HttpTypes.StoreCartShippingOption[]
  availablePaymentMethods: any[]
  paymentProvider?: string
  requiresPhone?: boolean
}

export default function SinglePageCheckout({
  cart,
  customer,
  availableShippingMethods,
  availablePaymentMethods,
  paymentProvider = "stripe",
  requiresPhone = false,
}: Props) {
  const isAuthorizeNet = paymentProvider === "authorizenet"

  // ── Address ────────────────────────────────────────────────────────
  const addressFormRef = useRef<HTMLFormElement>(null)

  const { state: sameAsBilling, toggle: toggleSameAsBilling } = useToggleState(
    cart?.shipping_address && cart?.billing_address
      ? compareAddresses(cart?.shipping_address, cart?.billing_address)
      : true
  )

  const [shippingFormData, setShippingFormData] = useState<Record<string, any>>({})

const [billingFormData, setBillingFormData] = useState<Record<string, string>>({})
const handleBillingFormDataChange = (data: Record<string, string>) => {
  setBillingFormData(data)
}

  const shippingAddress1 = cart.shipping_address?.address_1 || shippingFormData["shipping_address.address_1"]
  const shippingAddress2 = cart.shipping_address?.address_2 || shippingFormData["shipping_address.address_2"]

  const addressComplete = !!(
    (cart.shipping_address?.first_name || shippingFormData["shipping_address.first_name"]) &&
    (cart.shipping_address?.last_name || shippingFormData["shipping_address.last_name"]) &&
    shippingAddress1 &&
    !hasPoBoxAddress(shippingAddress1, shippingAddress2) &&
    (cart.shipping_address?.city || shippingFormData["shipping_address.city"]) &&
    (cart.shipping_address?.postal_code || shippingFormData["shipping_address.postal_code"]) &&
    (cart.email || shippingFormData["email"]) &&
    (!requiresPhone || !!(cart.shipping_address?.phone || shippingFormData["shipping_address.phone"]))
  )

  // ── Shipping ───────────────────────────────────────────────────────
  const [shippingMethodId, setShippingMethodId] = useState<string | null>(
    cart.shipping_methods?.at(-1)?.shipping_option_id || null
  )
  const [shippingLoading, setShippingLoading] = useState(false)
  const [shippingError, setShippingError] = useState<string | null>(null)
  const [calculatedPricesMap, setCalculatedPricesMap] = useState<Record<string, number>>({})
  const [isLoadingPrices, setIsLoadingPrices] = useState(true)

  useEffect(() => {
    setIsLoadingPrices(true)
    const promises = availableShippingMethods
      .filter(sm => sm.price_type === "calculated")
      .map(sm => calculatePriceForShippingOption(sm.id, cart.id))
    if (promises.length) {
      Promise.allSettled(promises).then(res => {
        const map: Record<string, number> = {}
        res.filter(r => r.status === "fulfilled")
           .forEach((p: any) => (map[p.value?.id || ""] = p.value?.amount))
        setCalculatedPricesMap(map)
        setIsLoadingPrices(false)
      })
    } else {
      setIsLoadingPrices(false)
    }
  }, [])

  // Auto-select the only shipping option if none is selected yet
  useEffect(() => {
    if (availableShippingMethods.length === 1 && !shippingMethodId) {
      handleSetShipping(availableShippingMethods[0].id)
    }
  }, [availableShippingMethods.length])

  const handleSetShipping = async (id: string) => {
    setShippingError(null)
    setShippingLoading(true)
    setShippingMethodId(id)
    await setShippingMethod({ cartId: cart.id, shippingMethodId: id })
      .then(() => retrieveCart(undefined, "*shipping_methods").then(fc => { if (fc) setLiveCart(prev => ({ ...prev, shipping_methods: fc.shipping_methods })) }))
      .catch(err => setShippingError(err.message))
      .finally(() => setShippingLoading(false))
  }

  // ── Payment ────────────────────────────────────────────────────────
  const [liveCart, setLiveCart] = useState<HttpTypes.StoreCart>(cart)

  // Sync liveCart when server re-renders cart prop (e.g. promo added/removed)
  useEffect(() => { setLiveCart(cart) }, [(cart as any)?.total, (cart as any)?.discount_total])

  const [paymentLoading, setPaymentLoading] = useState(false)
  const activeSession = liveCart.payment_collection?.payment_sessions?.find(
    (s: any) => s.status === "pending"
  )

  // Only use the active session's provider if it's in the filtered available methods
  const activeSessionIsValid = activeSession &&
    availablePaymentMethods.some((m: any) => m.id === activeSession.provider_id)

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(
    activeSessionIsValid
      ? activeSession!.provider_id
      : availablePaymentMethods[0]?.id ?? ""
  )
  const [cardComplete, setCardComplete] = useState(false)
  const [cardBrand, setCardBrand] = useState<string | null>(null)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [authorizeNetCardData, setAuthorizeNetCardData] = useState<AuthorizeNetCardData>({ cardNumber: "", month: "", year: "", cardCode: "" })
  const authorizeNetCardComplete = !!(authorizeNetCardData.cardNumber && authorizeNetCardData.month && authorizeNetCardData.year && authorizeNetCardData.cardCode)

  const paymentInitialized = useRef(false)
  useEffect(() => {
    if (paymentInitialized.current) return
    if (activeSessionIsValid) { paymentInitialized.current = true; return }
    // Don't init payment session if total is zero — no payment needed
    if (zeroTotal || paidByGiftcard) { paymentInitialized.current = true; return }
    if (!selectedPaymentMethod || (!isStripeLike(selectedPaymentMethod) && !isPaypal(selectedPaymentMethod) && !isAuthorizeNet)) return
    paymentInitialized.current = true
    setPaymentLoading(true)
    initiatePaymentSession(liveCart, { provider_id: "pp_system_default" })
      .then(() => retrieveCart(
        undefined,
        "*payment_collection, *payment_collection.payment_sessions, *shipping_methods"
      ))
      .then((freshCart) => { if (freshCart) setLiveCart(freshCart) })
      .catch(() => {})
      .finally(() => setPaymentLoading(false))
    return () => { paymentInitialized.current = false }
  }, [])

  const handlePaymentMethod = async (method: string) => {
    setPaymentError(null)
    setSelectedPaymentMethod(method)
    // Initiate session for Stripe and Authorize.net — PayPal creates its session on button click
    if (isStripeLike(method) || isAuthorizeNet) {
      setPaymentLoading(true)
      await initiatePaymentSession(liveCart, { provider_id: "pp_system_default" })
        .catch(err => { setPaymentError(err.message); return null })
      const freshCart = await retrieveCart(
        undefined,
        "*payment_collection, *payment_collection.payment_sessions, *shipping_methods"
      ).catch(() => null)
      if (freshCart) setLiveCart(freshCart)
      setPaymentLoading(false)
    }
  }

  // ── Consent ────────────────────────────────────────────────────────
  const [consentPrivacy, setConsentPrivacy] = useState(false)
  const [consentMedicationEducation, setConsentMedicationEducation] = useState(false)

  // ── Eligibility gate ───────────────────────────────────────────────
  const cartMeta = (liveCart as any).metadata as Record<string, any> | null

  const [eligibilityVerified, setEligibilityVerified] = useState<boolean>(true)
  const [cartRequiresEligibility, setCartRequiresEligibility] = useState<boolean>(false)
  const [showEligibilityModal, setShowEligibilityModal] = useState(false)
  const [eligibilitySaving, setEligibilitySaving] = useState(false)

  // ── Location selection ─────────────────────────────────────────────
  const [locations, setLocations] = useState<any[]>([])
  const [selectedLocation, setSelectedLocation] = useState<string>("")
  const [locationSaving, setLocationSaving] = useState(false)

  // Fetch clinic locations for referral tracking
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await fetch("/api/clinic-locations")
        const data = await res.json()
        setLocations(data.locations || [])
        // Restore from cart metadata if already selected
        const meta = (liveCart as any).metadata as Record<string, any> | null
        if (meta?.location_id) setSelectedLocation(meta.location_id)
      } catch { /* silent */ }
    }
    fetchLocations()
  }, [])

  useEffect(() => {
    const check = async () => {
      const domain = typeof window !== "undefined"
        ? ((window as any).__TENANT_DOMAIN__ || window.location.hostname)
        : ""

      // Collect unique product IDs from cart
      const items = liveCart.items || []
      const productIds = [...new Set(
        items.map((i: any) => i.product_id || i.variant?.product_id).filter(Boolean)
      )]

      // If no products or no domain, skip eligibility gate entirely
      if (!productIds.length || !domain) {
        setCartRequiresEligibility(false)
        setEligibilityVerified(true)
        return
      }

      // Check all products in parallel — gate only if at least one is mapped to a treatment
      const results = await Promise.all(
        productIds.map((pid: string) =>
          fetch(`/api/eligibility-check?domain=${encodeURIComponent(domain)}&productId=${encodeURIComponent(pid)}`)
            .then(r => r.json())
            .catch(() => ({ requiresEligibility: false }))
        )
      )

      const anyRequires = results.some((r: any) => r.requiresEligibility === true)
      setCartRequiresEligibility(anyRequires)

      if (!anyRequires) {
        // No mapped products in cart — no eligibility check needed
        setEligibilityVerified(true)
        return
      }

      // At least one product requires eligibility — check for existing data
      const hasSession = !!sessionStorage.getItem("mhc_eligibility_data")
      const hasMeta = !!(cartMeta?.eligibilityData || cartMeta?.locationId || cartMeta?.state)
      setEligibilityVerified(hasSession || hasMeta)
    }

    check()
  }, [])

  const clinicDomain = typeof window !== "undefined"
    ? ((window as any).__TENANT_DOMAIN__ || window.location.hostname)
    : ""

  const firstItem = liveCart.items?.[0]
  const firstProductId = (firstItem as any)?.product_id || (firstItem as any)?.variant?.product_id || ""
  const firstProductTitle = (firstItem as any)?.product_title || (firstItem as any)?.title || "Your Product"

  const handleEligibilityApproved = async (eligibilityData: Record<string, any>) => {
    setEligibilitySaving(true)
    try {
      const pubKey = typeof window !== "undefined" ? ((window as any).__TENANT_API_KEY__ || "") : ""
      await fetch(`/api/eligibility-metadata`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-publishable-api-key": pubKey },
        body: JSON.stringify({ eligibilityData, cartId: liveCart.id }),
      })
      try {
        sessionStorage.setItem("mhc_eligibility_data", JSON.stringify({ ...eligibilityData, cartId: liveCart.id }))
      } catch {}
      setEligibilityVerified(true)
      setShowEligibilityModal(false)
    } catch {
      setEligibilityVerified(true)
      setShowEligibilityModal(false)
    } finally {
      setEligibilitySaving(false)
    }
  }

  const handleLocationChange = async (locationId: string) => {
    setSelectedLocation(locationId)
    if (!locationId) return
    const loc = locations.find((l: any) => l.id === locationId)
    if (!loc) return
    setLocationSaving(true)
    try {
      await fetch("/api/cart-location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartId: liveCart.id, locationId: loc.id, locationName: loc.name }),
      })
    } catch { /* silent */ }
    setLocationSaving(false)
  }

  const cartAny = liveCart as any
  const paidByGiftcard = cartAny?.gift_cards?.length > 0 && cartAny?.total === 0
  const zeroTotal = (cartAny?.total ?? 1) === 0
  const noPaymentNeeded = paidByGiftcard || zeroTotal
  const countryCode = cart.shipping_address?.country_code?.toLowerCase() || "us"

  // ── Handle Stripe redirect return (Affirm/Klarna cancel or success) ──
  const searchParams = useSearchParams()
  const stripeHook = (() => { try { return useStripe() } catch { return null } })()
  useEffect(() => {
    if (!searchParams.get("payment_return")) return
    const clientSecret = searchParams.get("payment_intent_client_secret")
    if (!clientSecret || !stripeHook) return
    stripeHook.retrievePaymentIntent(clientSecret).then(({ paymentIntent }) => {
      if (paymentIntent?.status === "succeeded" || paymentIntent?.status === "requires_capture") {
        import("@lib/data/cart").then(({ placeOrder }) => placeOrder())
      } else {
        setPaymentError("Payment was cancelled or failed. Please try again.")
        window.history.replaceState({}, "", window.location.pathname)
      }
    })
  }, [searchParams, stripeHook])

  const canPlaceOrder =
    addressComplete &&
    (liveCart.shipping_methods?.length ?? 0) > 0 &&
    (noPaymentNeeded || activeSession || isPaypal(selectedPaymentMethod) || isAuthorizeNet) &&
    (noPaymentNeeded || !isStripeLike(selectedPaymentMethod) || cardComplete || isAuthorizeNet) &&
    (noPaymentNeeded || !isAuthorizeNet || authorizeNetCardComplete) &&
    consentPrivacy &&
    consentMedicationEducation &&
    (!cartRequiresEligibility || eligibilityVerified) &&
    (locations.length === 0 || !!selectedLocation)

  return (
    <>
    <PaymentWrapper cart={liveCart} noPaymentNeeded={noPaymentNeeded}>
    <div className="w-full flex flex-col gap-y-8">

      {/* ── SECTION 1: Shipping Address ── */}
      <section className="bg-white">
        <h2 className="text-3xl-regular font-semibold mb-6">Shipping Address</h2>
        <form ref={addressFormRef}>
          <ShippingAddress
            customer={customer}
            checked={sameAsBilling}
            onChange={toggleSameAsBilling}
            cart={cart}
            onFormDataChange={setShippingFormData}
            requiresPhone={requiresPhone}
          />
          {!sameAsBilling && (
            <div className="mt-8">
              <h2 className="text-3xl-regular font-semibold pb-6">Billing Address</h2>
              <BillingAddress cart={cart} onFormDataChange={handleBillingFormDataChange} />
            </div>
          )}
        </form>
        <hr className="mt-8" />
      </section>

      {/* ── SECTION: Referral Location ── */}
      {locations.length > 0 && (
        <section className="bg-white">
          <h2 className="text-3xl-regular font-semibold mb-2">Referral Location</h2>
          <p className="text-ui-fg-muted text-sm mb-6">Which location referred you to us?</p>
          <div className="relative">
            <select
              value={selectedLocation}
              onChange={(e) => handleLocationChange(e.target.value)}
              disabled={locationSaving}
              className="w-full rounded-md border border-ui-border-base bg-ui-bg-field px-4 py-3 text-base text-ui-fg-base focus:border-ui-border-interactive focus:outline-none appearance-none"
            >
              <option value="">Select a location *</option>
              {locations.map((loc: any) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}{loc.city && loc.state ? ` — ${loc.city}, ${loc.state}` : ""}
                </option>
              ))}
            </select>
          </div>
          <hr className="mt-8" />
        </section>
      )}

      {/* ── SECTION 2: Shipping Method ── */}
      <section className="bg-white">
        <h2 className="text-3xl-regular font-semibold mb-2">Delivery Method</h2>
        <p className="text-ui-fg-muted text-sm mb-6">How would you like your order delivered?</p>
        <RadioGroup value={shippingMethodId} onChange={v => v && handleSetShipping(v)}>
          {availableShippingMethods.map(option => {
            const isDisabled =
              option.price_type === "calculated" &&
              !isLoadingPrices &&
              typeof calculatedPricesMap[option.id] !== "number"
            return (
              <Radio
                key={option.id}
                value={option.id}
                disabled={isDisabled}
                className={clx(
                  "flex items-center justify-between cursor-pointer py-4 border rounded-lg px-6 mb-2 hover:shadow-borders-interactive-with-active",
                  {
                    "border-ui-border-interactive bg-ui-bg-field-component": option.id === shippingMethodId,
                    "cursor-not-allowed opacity-50": isDisabled,
                  }
                )}
              >
                <div className="flex items-center gap-x-4">
                  <MedusaRadio checked={option.id === shippingMethodId} />
                  <span>{option.name}</span>
                </div>
                <span className="font-medium">
                  {option.price_type === "flat" ? (
                    convertToLocale({ amount: option.amount!, currency_code: cart.currency_code })
                  ) : calculatedPricesMap[option.id] ? (
                    convertToLocale({ amount: calculatedPricesMap[option.id], currency_code: cart.currency_code })
                  ) : isLoadingPrices ? <Loader /> : "-"}
                </span>
              </Radio>
            )
          })}
        </RadioGroup>
        {shippingError && <ErrorMessage error={shippingError} />}
        <hr className="mt-8" />
      </section>

      {/* ── SECTION 3: Payment ── */}
      <section className="bg-white">
        <h2 className="text-3xl-regular font-semibold mb-6">Payment</h2>
          {paymentLoading ? (
            <div className="w-full h-24 flex items-center justify-center border rounded-lg bg-gray-50 border-dashed">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs text-gray-500 font-medium">Setting up payment...</p>
              </div>
            </div>
          ) : (
            <>
              {zeroTotal && !paidByGiftcard && (
                <div className="flex items-center gap-x-2 py-3 px-4 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
                  <span>✓</span>
                  <span>Your promotion code covers the full order — no payment required.</span>
                </div>
              )}
              {!noPaymentNeeded && availablePaymentMethods.length > 0 && (
                <RadioGroup value={selectedPaymentMethod} onChange={handlePaymentMethod}>
                  {availablePaymentMethods.map(method => (
                    <div key={method.id}>
                      {isStripeLike(method.id) && !isAuthorizeNet ? (
                        <StripeCardContainer
                          paymentProviderId={method.id}
                          selectedPaymentOptionId={selectedPaymentMethod}
                          paymentInfoMap={paymentInfoMap}
                          setCardBrand={setCardBrand}
                          setError={setPaymentError}
                          setCardComplete={setCardComplete}
                        />
                      ) : isAuthorizeNet && (isStripeLike(method.id) || method.id?.startsWith("pp_system_default")) ? (
                        <AuthorizeNetCardContainer
                          paymentProviderId={method.id}
                          selectedPaymentOptionId={selectedPaymentMethod}
                          paymentInfoMap={{ ...paymentInfoMap, [method.id]: { title: "Credit Card", icon: paymentInfoMap["pp_stripe_stripe"]?.icon ?? paymentInfoMap["pp_system_default"]?.icon } }}
                          onCardDataChange={setAuthorizeNetCardData}
                        />
                      ) : (
                        <div
                          className={clx(
                            "flex items-center gap-x-4 cursor-pointer py-4 border rounded-lg px-6 mb-2",
                            { "border-ui-border-interactive": method.id === selectedPaymentMethod }
                          )}
                          onClick={() => handlePaymentMethod(method.id)}
                        >
                          <MedusaRadio checked={method.id === selectedPaymentMethod} />
                          <span>{paymentInfoMap[method.id]?.title || method.id}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </RadioGroup>
              )}
              {paidByGiftcard && <p className="text-ui-fg-subtle text-sm">Paying with gift card</p>}
            </>
          )}
        {paymentError && <ErrorMessage error={paymentError} />}
        <hr className="mt-8" />
      </section>

      {/* ── SECTION 4: Consent + Place Order ── */}
      <section className="bg-white pb-8">
        <p className="text-sm text-ui-fg-muted mb-6">
          Your personal data will be used to process your order, support your experience
          throughout this website, and for other purposes described in our{" "}
          <a href={`/${countryCode}/privacy-policy`} target="_blank" rel="noopener noreferrer" className="text-ui-fg-interactive hover:underline">privacy policy</a>.
        </p>

        <div className="flex flex-col gap-y-4 mb-6">
          <label className="flex items-start gap-x-3 cursor-pointer">
            <input type="checkbox" checked={consentPrivacy}
              onChange={e => setConsentPrivacy(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-ui-fg-interactive flex-shrink-0" />
            <span className="text-sm text-ui-fg-base">
              I consent to the{" "}
              <a href={`/${countryCode}/privacy-policy`} target="_blank" rel="noopener noreferrer" className="text-ui-fg-interactive hover:underline">privacy policy</a>,{" "}
              <a href={`/${countryCode}/telehealth`} target="_blank" rel="noopener noreferrer" className="text-ui-fg-interactive hover:underline">telehealth</a>,{" "}
              <a href={`/${countryCode}/terms`} target="_blank" rel="noopener noreferrer" className="text-ui-fg-interactive hover:underline">terms and conditions</a>,{" "}
              <a href={`/${countryCode}/purchase-terms`} target="_blank" rel="noopener noreferrer" className="text-ui-fg-interactive hover:underline">purchase terms</a>,{" "}
              <a href={`/${countryCode}/glp1-waiver`} target="_blank" rel="noopener noreferrer" className="text-ui-fg-interactive hover:underline">GLP-1 treatment laboratory testing waiver</a>,{" "}
              <a href={`/${countryCode}/glp1-treatment-consent`} target="_blank" rel="noopener noreferrer" className="text-ui-fg-interactive hover:underline">Informed Consent for GLP-1, Peptide &amp; Wellness Treatments</a>,{" "}
              <a href={`/${countryCode}/lab-work-waiver`} target="_blank" rel="noopener noreferrer" className="text-ui-fg-interactive hover:underline">baseline lab work waiver</a>, and{" "}
              <a href={`/${countryCode}/shipping-policy`} target="_blank" rel="noopener noreferrer" className="text-ui-fg-interactive hover:underline">shipping, refund and return policy</a>.
            </span>
          </label>
          <label className="flex items-start gap-x-3 cursor-pointer">
            <input type="checkbox" checked={consentMedicationEducation}
              onChange={e => setConsentMedicationEducation(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-ui-fg-interactive flex-shrink-0" />
            <span className="text-sm text-ui-fg-base">
              I have read and understood the{" "}
              <a href={`/${countryCode}/medication-safety-education`} target="_blank" rel="noopener noreferrer" className="text-ui-fg-interactive hover:underline">medication safety &amp; patient education</a>{" "}
              (English / Español), including dosing, syringe unit, and nursing team verification instructions{" "}
              <span className="text-red-500">*</span>
            </span>
          </label>
        </div>

        {!canPlaceOrder && (
          <div className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-4">
            <p className="font-medium mb-1">Before placing your order, please complete:</p>
            <ul className="list-disc list-inside space-y-1">
              {!addressComplete && <li>Shipping address</li>}
              {(liveCart.shipping_methods?.length ?? 0) === 0 && <li>Delivery method</li>}
              {!paidByGiftcard && !activeSession && !zeroTotal && !isPaypal(selectedPaymentMethod) && !isAuthorizeNet && <li>Payment details</li>}
              {isStripeLike(selectedPaymentMethod) && !isAuthorizeNet && !cardComplete && activeSession && !zeroTotal && !noPaymentNeeded && <li>Card details</li>}
              {isAuthorizeNet && !authorizeNetCardComplete && !zeroTotal && !noPaymentNeeded && <li>Card details</li>}
              {!consentPrivacy && <li>Consent to privacy policy and telehealth terms</li>}
              {!consentMedicationEducation && <li>Review medication safety &amp; patient education</li>}
              {cartRequiresEligibility && !eligibilityVerified && (
                <li>
                  Health eligibility screening —{" "}
                  <button
                    onClick={() => setShowEligibilityModal(true)}
                    className="underline font-semibold text-amber-800 hover:text-amber-900"
                  >
                    Complete now
                  </button>
                </li>
              )}
              {locations.length > 0 && !selectedLocation && <li>Select referral location</li>}
            </ul>
          </div>
        )}

        <div className={!canPlaceOrder ? "opacity-50 pointer-events-none" : ""}>
          {(activeSession || noPaymentNeeded || isPaypal(selectedPaymentMethod) || isAuthorizeNet) ? (
            <PaymentButton
              cart={liveCart}
              noPaymentNeeded={noPaymentNeeded}
              selectedPaymentMethod={selectedPaymentMethod}
              authorizeNetCardData={isAuthorizeNet ? authorizeNetCardData : undefined}
              data-testid="submit-order-button"
              onBeforeSubmit={async () => {
                // MUST succeed before any payment is attempted. The "Place
                // order" button is enabled from what's typed in the form, but
                // the details only reach the cart here — if this save fails
                // and we carry on, the card is charged and the order is
                // created with no name/email/address (order #437, 2026-11-04).
                // Every payment button aborts when this throws.
                if (!addressFormRef.current) {
                  throw new Error("We couldn't read your shipping details. Please refresh the page and try again. You have not been charged.")
                }
                const formData = new FormData(addressFormRef.current)
                if (sameAsBilling) {
                  formData.set("same_as_billing", "on")
                } else {
                  Object.entries(billingFormData).forEach(([key, value]) => {
                    formData.set(key, value)
                  })
                }
                const saveError = await saveShippingAddress(formData)
                if (saveError) {
                  console.error("[checkout] saveShippingAddress failed:", saveError)
                  throw new Error("We couldn't save your contact and shipping details. Please refresh the page and try again. You have not been charged.")
                }
              }}
            />
          ) : (
            <button disabled className="w-full rounded-2xl bg-gray-300 text-white py-3 font-semibold cursor-not-allowed text-sm">
              Place order
            </button>
          )}
        </div>
      </section>

    </div>
    </PaymentWrapper>

      {cartRequiresEligibility && showEligibilityModal && firstProductId && (
        <EligibilityModal
          productId={firstProductId}
          productTitle={firstProductTitle}
          clinicDomain={clinicDomain}
          onClose={() => setShowEligibilityModal(false)}
          onApproved={handleEligibilityApproved}
        />
      )}
    </>
  )
}