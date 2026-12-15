// What the trial form sends: its yup schema (TrialForm) says the same,
// phone, gdpr and terms optional.
export type Trial = {
    name: string,
    email: string,
    jobTitle: string,
    country: string,
    expectedUsers: number,
    phone?: string,
    gdpr?: boolean,
    terms?: boolean,
    timestamp: string,
}
