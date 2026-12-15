import Footer from '@components/Footer';
import TrialForm from "@components/forms/TrialForm";
import { HeaderSolid } from '@components/Header';
import Layout from '@components/layouts/Layout';
import React from "react";

export default function Trial() {
  return (
    <Layout title="Team Trial">
      {/* Dark like the rest of the site (K-273); color-scheme makes the browser's own controls dark too. */}
      <div className="min-h-screen bg-ground text-muted antialiased [color-scheme:dark]">
        <HeaderSolid />
        <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-24 sm:pb-32">
          <TrialForm />
        </main>
        <Footer />
      </div>
    </Layout>
  )
}
