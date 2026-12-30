import { headers } from "next/headers"
import { Metadata } from "next"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Informed Consent for GLP-1, Peptide & Wellness Treatments" }

async function getClinicName(): Promise<string> {
  try {
    const h = await headers()
    const host = h.get("x-forwarded-host") || h.get("host") || ""
    const backend = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
    const res = await fetch(`${backend}/store/clinics/tenant-config`, {
      headers: { "x-forwarded-host": host, "x-publishable-api-key": process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || "" },
      cache: "no-store",
    })
    if (res.ok) { const data = await res.json(); return data?.tenant?.name || "Our Clinic" }
  } catch {}
  return "Our Clinic"
}

export default async function GLP1TreatmentConsentPage() {
  const clinic = await getClinicName()
  return (
    <div className="content-container py-12 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Informed Consent for GLP-1, Peptide &amp; Wellness Treatments</h1>
      <p className="text-lg text-ui-fg-muted mb-8">{clinic}</p>
      <div className="prose prose-sm max-w-none text-ui-fg-subtle space-y-4" style={{ lineHeight: 1.8 }}>

        <nav aria-label="Consent sections">
          <ul className="list-disc pl-6 space-y-1">
            <li><a href="#glp-1-and-glp-1-gip-treatments" className="text-ui-fg-interactive hover:underline">Informed Consent for GLP-1 and GLP-1/GIP Treatments</a></li>
            <li><a href="#lipo-b-and-glutathione" className="text-ui-fg-interactive hover:underline">Informed Consent for Lipo-B and Glutathione</a></li>
            <li><a href="#nad" className="text-ui-fg-interactive hover:underline">Informed Consent for NAD+</a></li>
            <li><a href="#peptide-therapy" className="text-ui-fg-interactive hover:underline">Informed Consent for Peptide Therapy (Glow + BPC)</a></li>
            <li><a href="#hair-and-skin-oral-support" className="text-ui-fg-interactive hover:underline">Informed Consent for Hair and Skin Oral Support (GHK-Cu LPT Tablets and Hair Force One)</a></li>
          </ul>
        </nav>

        <section id="glp-1-and-glp-1-gip-treatments" className="scroll-mt-24 space-y-4 border-t border-ui-border-base pt-8 mt-10">
          <h2 className="text-2xl font-bold">Informed Consent for GLP-1 and GLP-1/GIP Treatments</h2>

          <h3 className="text-xl font-semibold mt-6">Treatment Consent</h3>
          <p>You consent to receive treatment with compounded GLP-1 or GLP-1/GIP medications, including semaglutide or tirzepatide, for weight loss or metabolic support through {clinic}.</p>
          <p>You understand these medications are prepared and dispensed by licensed third-party pharmacies. They are not the same as FDA-approved brand products such as Ozempic, Wegovy, Mounjaro, or Zepbound.</p>

          <h3 className="text-xl font-semibold mt-6">Potential Benefits</h3>
          <ul className="list-disc pl-6 space-y-1">
            <li>Potential weight loss</li>
            <li>Potential improvement in blood sugar control</li>
            <li>Reduced appetite</li>
          </ul>

          <h3 className="text-xl font-semibold mt-6">Risks and Side Effects</h3>
          <p>You understand possible risks and side effects include:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Nausea, vomiting, diarrhea, constipation</li>
            <li>Abdominal pain</li>
            <li>Fatigue, headache, dizziness</li>
            <li>Injection site reactions</li>
            <li>Low blood sugar</li>
            <li>Pancreatitis</li>
            <li>Gallbladder problems</li>
            <li>Kidney issues</li>
            <li>Thyroid tumors observed in animal studies</li>
            <li>Allergic reactions</li>
            <li>Rare severe gastrointestinal effects such as ileus or bowel obstruction</li>
          </ul>

          <h3 className="text-xl font-semibold mt-6">Compounded Medication Disclosure</h3>
          <p>You understand compounded medications do not undergo FDA premarket approval. These medications are prepared by state-licensed pharmacies regulated by state pharmacy boards and required to follow applicable FDA standards and pharmacy regulations for compounding, quality, and safety.</p>
          <p>You understand compounded formulations are patient-specific and differ from commercially manufactured brand products.</p>

          <h3 className="text-xl font-semibold mt-6">Medical History and Alternatives</h3>
          <p>You confirm you provided complete and accurate information regarding your medical history, allergies, current medications, and supplements. You discussed alternatives such as nutrition changes, physical activity, other medications, or surgical options with your provider.</p>

          <h3 className="text-xl font-semibold mt-6">Your Responsibilities</h3>
          <p>You agree to follow prescribed dosing instructions, report side effects promptly, and participate in follow-up evaluations as requested.</p>

          <h3 className="text-xl font-semibold mt-6">Results and Discontinuation</h3>
          <p>You understand results vary. You may stop treatment at any time by communicating with your provider.</p>

          <h3 className="text-xl font-semibold mt-6">Lifestyle Expectations</h3>
          <p>You understand GLP-1 and GLP-1/GIP medications are not a substitute for healthy eating or physical activity. You understand long-term and sustainable weight loss requires active lifestyle changes while on medication and beyond.</p>
          <p>You agree to support treatment outcomes by practicing healthy eating, regular physical activity, adequate sleep, stress resilience, avoidance of risky substances, and positive social support habits.</p>

          <h3 className="text-xl font-semibold mt-6">Release</h3>
          <p>You acknowledge receipt and review of this information and release the clinic from liability related to unforeseen complications associated with treatment.</p>

          <div className="mt-8 p-6 border border-amber-200 rounded-lg bg-amber-50">
            <h3 className="font-semibold text-amber-900 mb-2">Important Safety Notice</h3>
            <p className="text-amber-800">Seek urgent medical care for severe abdominal pain, persistent vomiting, fainting, trouble breathing, or signs of an allergic reaction. Call 911 or go to the nearest emergency room if symptoms are severe or worsening.</p>
          </div>

          <h3 className="text-xl font-semibold mt-6">Dispute Resolution Notice</h3>
          <p>Any dispute related to these terms or the services provided by {clinic} will be resolved through binding arbitration rather than court proceedings. This process applies to all current and future services.</p>
        </section>

        <section id="lipo-b-and-glutathione" className="scroll-mt-24 space-y-4 border-t border-ui-border-base pt-8 mt-10">
          <h2 className="text-2xl font-bold">Informed Consent for Lipo-B and Glutathione</h2>

          <h3 className="text-xl font-semibold mt-6">Treatment Consent</h3>
          <p>You consent to receive Lipo-B, glutathione, or both through {clinic}, as prescribed by a provider licensed in your state of residence after a Good Faith Examination by telehealth.</p>
          <p>Lipo-B is a lipotropic injection of methionine, inositol, and choline (MIC) with vitamin B12, used as part of a weight-management plan. Glutathione is an antioxidant used for wellness and skin support. Lipo-B and glutathione are given as a small injection under the skin (subcutaneous), and glutathione is also available as a nasal spray. You give the medication to yourself at home, using the pharmacy’s written instructions.</p>

          <h3 className="text-xl font-semibold mt-6">Potential Benefits</h3>
          <ul className="list-disc pl-6 space-y-1">
            <li>Support for a weight-management plan and energy (Lipo-B)</li>
            <li>Antioxidant support for general wellness and skin (glutathione)</li>
          </ul>

          <h3 className="text-xl font-semibold mt-6">Risks and Side Effects</h3>
          <p>You understand possible risks and side effects include:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Pain, redness, itching, bruising, soreness, or a small lump at the injection site; rarely nerve injury or infection</li>
            <li>Light-headedness, fainting, flushing, headache, or nausea</li>
            <li>Lipo-B: stomach upset or diarrhea</li>
            <li>Glutathione: bloating, cramping, stomach upset, headache, or dizziness</li>
            <li>Rarely, wheezing or tightness in the chest, especially in people with asthma, or a rash; the nasal spray may trigger an asthma attack in people with asthma</li>
            <li>Allergic reactions, including rarely anaphylaxis</li>
          </ul>

          <h3 className="text-xl font-semibold mt-6">Compounded Medication Disclosure</h3>
          <p>You understand these products are prepared and dispensed by a licensed compounding pharmacy on a prescription written for you. They are not FDA-approved and have not been reviewed by the FDA for safety, effectiveness, or quality. Lipo-B and glutathione are elective wellness services, and glutathione is not a skin-lightening treatment.</p>
          <p>You understand results are not guaranteed and may be temporary.</p>

          <h3 className="text-xl font-semibold mt-6">Medical History and Alternatives</h3>
          <p>You confirm you provided complete and accurate information regarding your medical history, allergies, current medications, and supplements. You discussed alternatives such as no treatment, nutrition and exercise changes, or other wellness options with your provider.</p>

          <h3 className="text-xl font-semibold mt-6">Your Responsibilities</h3>
          <p>You agree to use only the product shipped by the pharmacy, at the dose and schedule on your prescription, and to follow the pharmacy label for storage, injection technique, and disposal of needles in a sharps container or rigid, puncture-resistant container.</p>
          <p>You agree to tell your provider about pregnancy, breastfeeding, asthma, kidney disease, gallbladder disease, cobalt allergy, Leber’s disease, or any allergy before each prescription, report side effects promptly, and participate in follow-up evaluations as requested.</p>

          <h3 className="text-xl font-semibold mt-6">Results and Discontinuation</h3>
          <p>You understand results vary. You may stop treatment at any time by communicating with your provider.</p>

          <h3 className="text-xl font-semibold mt-6">Lifestyle Expectations</h3>
          <p>You understand these products are not a substitute for healthy eating, physical activity, or medical care.</p>

          <h3 className="text-xl font-semibold mt-6">Release</h3>
          <p>You acknowledge receipt and review of this information and release the clinic from liability related to unforeseen complications associated with treatment.</p>

          <div className="mt-8 p-6 border border-amber-200 rounded-lg bg-amber-50">
            <h3 className="font-semibold text-amber-900 mb-2">Important Safety Notice</h3>
            <p className="text-amber-800">Seek urgent medical care for trouble breathing, fainting, swelling of the face, lips, tongue, or throat, chest pain, or signs of an allergic reaction. Call 911 or go to the nearest emergency room if symptoms are severe or worsening.</p>
          </div>

          <h3 className="text-xl font-semibold mt-6">Dispute Resolution Notice</h3>
          <p>Any dispute related to these terms or the services provided by {clinic} will be resolved through binding arbitration rather than court proceedings. This process applies to all current and future services.</p>
        </section>

        <section id="nad" className="scroll-mt-24 space-y-4 border-t border-ui-border-base pt-8 mt-10">
          <h2 className="text-2xl font-bold">Informed Consent for NAD+</h2>

          <h3 className="text-xl font-semibold mt-6">Treatment Consent</h3>
          <p>You consent to receive NAD+ through {clinic} by subcutaneous injection or as a sublingual tablet (dissolved under the tongue or in the cheek), as prescribed by a provider licensed in your state of residence after a Good Faith Examination by telehealth.</p>
          <p>NAD+ (nicotinamide adenine dinucleotide) is a coenzyme made from vitamin B3 (niacin) that is found in every cell and plays a role in energy production and cellular repair. NAD+ levels decline with age, and NAD+ is offered as a wellness service. You take the medication at home, using the pharmacy’s written instructions.</p>

          <h3 className="text-xl font-semibold mt-6">Potential Benefits</h3>
          <ul className="list-disc pl-6 space-y-1">
            <li>Possible support for energy and cellular health</li>
            <li>Benefits for energy, aging, mood, or cognition have not been established by the FDA</li>
          </ul>

          <h3 className="text-xl font-semibold mt-6">Risks and Side Effects</h3>
          <p>You understand possible risks and side effects include:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Injection: stinging, redness, soreness, or swelling at the site</li>
            <li>Headache, nausea, or dizziness</li>
            <li>Brief muscle tightness, including chest tightness, during or right after the injection</li>
            <li>NAD+ may increase the energy available to cells, including cancer cells; its effect on cancer growth is not known</li>
            <li>Allergic reactions (rare)</li>
          </ul>

          <h3 className="text-xl font-semibold mt-6">Compounded Medication Disclosure</h3>
          <p>You understand these products are prepared and dispensed by a licensed compounding pharmacy on a prescription written for you. They are not FDA-approved and have not been reviewed by the FDA for safety, effectiveness, or quality.</p>

          <h3 className="text-xl font-semibold mt-6">Medical History and Alternatives</h3>
          <p>You confirm you provided complete and accurate information regarding your medical history, allergies, current medications, and supplements. You discussed alternatives such as no treatment, nutrition and sleep changes, or other wellness options with your provider.</p>

          <h3 className="text-xl font-semibold mt-6">Your Responsibilities</h3>
          <p>You agree to use only the product shipped by the pharmacy, at the dose and schedule on your prescription, and to follow the pharmacy label for storage, administration, and disposal of needles in a sharps container or rigid, puncture-resistant container.</p>
          <p>You confirm you are not allergic to niacin or vitamin B3, are not pregnant or breastfeeding, and do not have active cancer or current cancer treatment unless you have provided written clearance from your oncologist. You agree to tell your provider about any heart, kidney, or liver disease, report side effects promptly, and participate in follow-up evaluations as requested.</p>

          <h3 className="text-xl font-semibold mt-6">Results and Discontinuation</h3>
          <p>You understand results vary. You may stop treatment at any time by communicating with your provider.</p>

          <h3 className="text-xl font-semibold mt-6">Lifestyle Expectations</h3>
          <p>You understand NAD+ is not a substitute for healthy eating, physical activity, sleep, or medical care.</p>

          <h3 className="text-xl font-semibold mt-6">Release</h3>
          <p>You acknowledge receipt and review of this information and release the clinic from liability related to unforeseen complications associated with treatment.</p>

          <div className="mt-8 p-6 border border-amber-200 rounded-lg bg-amber-50">
            <h3 className="font-semibold text-amber-900 mb-2">Important Safety Notice</h3>
            <p className="text-amber-800">Seek urgent medical care for trouble breathing, fainting, swelling of the face, lips, tongue, or throat, chest pain, or signs of an allergic reaction. Call 911 or go to the nearest emergency room if symptoms are severe or worsening.</p>
          </div>

          <h3 className="text-xl font-semibold mt-6">Dispute Resolution Notice</h3>
          <p>Any dispute related to these terms or the services provided by {clinic} will be resolved through binding arbitration rather than court proceedings. This process applies to all current and future services.</p>
        </section>

        <section id="peptide-therapy" className="scroll-mt-24 space-y-4 border-t border-ui-border-base pt-8 mt-10">
          <h2 className="text-2xl font-bold">Informed Consent for Peptide Therapy (Glow + BPC)</h2>

          <h3 className="text-xl font-semibold mt-6">Treatment Consent</h3>
          <p>You consent to receive Glow + BPC peptide therapy through {clinic} by subcutaneous injection, as prescribed by a provider licensed in your state of residence after a Good Faith Examination by telehealth. You give the injection to yourself at home, after your provider teaches you the technique by video, using the pharmacy’s written instructions.</p>
          <p>Glow + BPC combines four peptides: BPC-157 (used to support repair of tendons, ligaments, muscle, and gut tissue), GHK-Cu or copper peptide (used to support collagen, skin firmness, wound healing, and hair quality), KPV (used for skin and gut inflammation), and TB-500 (used to support tissue repair and recovery).</p>

          <h3 className="text-xl font-semibold mt-6">Potential Benefits</h3>
          <ul className="list-disc pl-6 space-y-1">
            <li>Potential support for tissue repair and recovery</li>
            <li>Potential support for collagen, skin firmness, and hair quality</li>
            <li>Potential reduction of skin and gut inflammation</li>
          </ul>

          <h3 className="text-xl font-semibold mt-6">Risks and Side Effects</h3>
          <p>You understand possible risks and side effects include:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Stinging, redness, itching, swelling, pain, or a small bump at the injection site</li>
            <li>Temporary bluish or darkened skin at the injection site (GHK-Cu)</li>
            <li>Headache, fatigue, dizziness, nausea, or flushing</li>
            <li>Changes in blood pressure or heart rate</li>
            <li>Infection at the injection site (rare)</li>
            <li>Allergic reactions, including rarely anaphylaxis</li>
            <li>Unknown risks: BPC-157 and TB-500 may promote new blood vessel growth, and it is not known whether this could speed the growth of an existing tumor</li>
          </ul>

          <h3 className="text-xl font-semibold mt-6">Compounded Medication Disclosure</h3>
          <p>You understand these peptides are compounded by a licensed compounding pharmacy on a prescription written for you. They are not FDA-approved drugs and have not been reviewed by the FDA for safety, effectiveness, or quality. Human research on them is limited, and long-term effects are not known. Benefits are not guaranteed.</p>

          <h3 className="text-xl font-semibold mt-6">Medical History and Alternatives</h3>
          <p>You confirm you provided complete and accurate information regarding your medical history, allergies, current medications, and supplements. You discussed alternatives such as no treatment, nutrition and exercise changes, or other approaches to tissue repair and skin health with your provider.</p>

          <h3 className="text-xl font-semibold mt-6">Your Responsibilities</h3>
          <p>You agree to use only the product shipped by the pharmacy, at the dose and schedule on your prescription, to keep the medication refrigerated, to use a sharps container for needles, and never to share needles or medication.</p>
          <p>You understand Glow + BPC is not used during pregnancy, breastfeeding, or while planning pregnancy; with active cancer, cancer treatment, or cancer within the past 5 years unless your oncologist has cleared treatment in writing; with an allergy to any ingredient; or, for GHK-Cu, with a copper allergy or Wilson’s disease.</p>
          <p>You agree to stop the medication and contact your provider for hives, swelling, difficulty breathing, chest pain, severe headache, vision change, a new lump, or any unexpected symptom, and to participate in follow-up evaluations as requested.</p>

          <h3 className="text-xl font-semibold mt-6">Results and Discontinuation</h3>
          <p>You understand results vary and a course of treatment may be needed. You may stop treatment at any time by communicating with your provider.</p>

          <h3 className="text-xl font-semibold mt-6">Lifestyle Expectations</h3>
          <p>You understand peptide therapy is not a substitute for healthy eating, physical activity, sleep, or medical care.</p>

          <h3 className="text-xl font-semibold mt-6">Release</h3>
          <p>You acknowledge receipt and review of this information and release the clinic from liability related to unforeseen complications associated with treatment.</p>

          <div className="mt-8 p-6 border border-amber-200 rounded-lg bg-amber-50">
            <h3 className="font-semibold text-amber-900 mb-2">Important Safety Notice</h3>
            <p className="text-amber-800">Seek urgent medical care for trouble breathing, fainting, swelling of the face, lips, tongue, or throat, chest pain, or signs of an allergic reaction. Call 911 or go to the nearest emergency room if symptoms are severe or worsening.</p>
          </div>

          <h3 className="text-xl font-semibold mt-6">Dispute Resolution Notice</h3>
          <p>Any dispute related to these terms or the services provided by {clinic} will be resolved through binding arbitration rather than court proceedings. This process applies to all current and future services.</p>
        </section>

        <section id="hair-and-skin-oral-support" className="scroll-mt-24 space-y-4 border-t border-ui-border-base pt-8 mt-10">
          <h2 className="text-2xl font-bold">Informed Consent for Hair and Skin Oral Support (GHK-Cu LPT Tablets and Hair Force One)</h2>

          <h3 className="text-xl font-semibold mt-6">Treatment Consent</h3>
          <p>You consent to receive GHK-Cu LPT tablets, Hair Force One tablets, or both through {clinic}, as prescribed by a provider licensed in your state of residence after a Good Faith Examination by telehealth.</p>
          <p>GHK-Cu LPT tablets contain a naturally occurring copper peptide used to support collagen, skin, wound tissue, and hair health, in a 4 mg chewable tablet taken by mouth once daily. Hair Force One is a tablet of iron (ferrous fumarate), vitamin B12 (methylcobalamin), zinc, vitamin C, biotin, and niacinamide, used to support hair growth and thickness, taken by mouth daily with food.</p>

          <h3 className="text-xl font-semibold mt-6">Potential Benefits</h3>
          <ul className="list-disc pl-6 space-y-1">
            <li>Potential support for collagen, skin, and hair health (GHK-Cu)</li>
            <li>Potential support for hair growth and thickness (Hair Force One)</li>
            <li>Changes in hair shedding and thickness may take about 3 months</li>
          </ul>

          <h3 className="text-xl font-semibold mt-6">Risks and Side Effects</h3>
          <p>You understand possible risks and side effects include:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Hair Force One: upset stomach, nausea, skin flushing, or temporary darkening of stools (from the iron)</li>
            <li>Taking too much iron or other nutrients can cause harmful effects and, rarely, toxicity</li>
            <li>Biotin can change the results of some lab tests</li>
            <li>Allergic reactions, including rarely anaphylaxis</li>
          </ul>

          <h3 className="text-xl font-semibold mt-6">Compounded Medication Disclosure</h3>
          <p>You understand both products are compounded by a licensed compounding pharmacy on a prescription written for you. They are not FDA-approved drugs and have not been reviewed by the FDA for safety, effectiveness, or quality. Benefits are not guaranteed.</p>

          <h3 className="text-xl font-semibold mt-6">Medical History and Alternatives</h3>
          <p>You confirm you provided complete and accurate information regarding your medical history, allergies, current medications, and supplements. You discussed alternatives such as no treatment, nutrition changes, or other hair and skin care options with your provider.</p>

          <h3 className="text-xl font-semibold mt-6">Your Responsibilities</h3>
          <p>You agree to use only the product prescribed, at the dose and schedule on your prescription, and not to exceed that dose.</p>
          <p>You agree to tell your provider about all iron, zinc, biotin, and multivitamin supplements you take, to take Hair Force One at least 2 hours apart from other medications, including antibiotics, to tell your provider and the lab about biotin use before any blood draw, to keep GHK-Cu tablets refrigerated, and to keep all medication away from children.</p>
          <p>You understand neither product is used with an allergy to any ingredient. GHK-Cu is not used during pregnancy or breastfeeding, with active cancer, with a copper or peptide allergy, or with Wilson’s disease or another copper metabolism disorder. Hair Force One is not used with an iron overload disorder such as hemochromatosis.</p>
          <p>You agree to stop the medication and contact your provider for hives, swelling, difficulty breathing, or any unexpected symptom, and to participate in follow-up evaluations as requested.</p>

          <h3 className="text-xl font-semibold mt-6">Results and Discontinuation</h3>
          <p>You understand results vary. You may stop treatment at any time by communicating with your provider.</p>

          <h3 className="text-xl font-semibold mt-6">Lifestyle Expectations</h3>
          <p>You understand these products are not a substitute for healthy eating, sleep, or medical care for hair loss or skin conditions.</p>

          <h3 className="text-xl font-semibold mt-6">Release</h3>
          <p>You acknowledge receipt and review of this information and release the clinic from liability related to unforeseen complications associated with treatment.</p>

          <div className="mt-8 p-6 border border-amber-200 rounded-lg bg-amber-50">
            <h3 className="font-semibold text-amber-900 mb-2">Important Safety Notice</h3>
            <p className="text-amber-800">Seek urgent medical care for trouble breathing, fainting, swelling of the face, lips, tongue, or throat, chest pain, or signs of an allergic reaction. Call 911 or go to the nearest emergency room if symptoms are severe or worsening.</p>
          </div>

          <h3 className="text-xl font-semibold mt-6">Dispute Resolution Notice</h3>
          <p>Any dispute related to these terms or the services provided by {clinic} will be resolved through binding arbitration rather than court proceedings. This process applies to all current and future services.</p>
        </section>

      </div>
    </div>
  )
}
