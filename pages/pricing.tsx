import Footer from '@components/Footer'
import { HeaderSolid } from '@components/Header'
import Layout from '@components/layouts/Layout'
import PricingTable from '@components/PricingTable'
import React from 'react'

function pricing() {
    return (
        <Layout title="Pricing" description="The Desktop edition is free. The Portal edition is free up to 2 clusters, and Premium beyond, priced by clusters, never by users.">
            <div className="min-h-screen bg-ground text-muted antialiased">
                <HeaderSolid />
                <PricingTable />
                <Footer />
            </div>
        </Layout>
    )
}

export default pricing
