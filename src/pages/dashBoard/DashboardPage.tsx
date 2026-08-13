import { MembersTable } from '../../components/MembersTable/MembersTable.tsx'
import { SummaryCards } from '../../components/summaryCards/SummaryCards.tsx'

function DashboardPage() {
  return (
    <>
      <SummaryCards />
      <MembersTable />
    </>
  )
}

export default DashboardPage
