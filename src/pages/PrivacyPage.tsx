import React from 'react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-[#F5F7FA]">Privacy Policy</h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#BFC8D6]">
        <p>
          CampusInk separates the public marketing website from the local Windows desktop printing
          station.
        </p>
        <h2 className="font-heading text-lg font-semibold text-[#F5F7FA]">
          1. Printing Documents
        </h2>
        <p>
          This website does not receive, upload, or store any private printing documents. The
          Interactive Demo runs entirely as a frontend simulation in your browser.
        </p>
        <h2 className="font-heading text-lg font-semibold text-[#F5F7FA]">
          2. Local Session Handling
        </h2>
        <p>
          In the CampusInk desktop station, uploaded documents are handled locally for spooling to
          the connected printer and are cleared when the session resets or expires.
        </p>
        <h2 className="font-heading text-lg font-semibold text-[#F5F7FA]">
          3. Contact Submissions
        </h2>
        <p>
          Information submitted through the Contact page is used solely to respond to your inquiry.
        </p>
      </div>
    </div>
  );
};
