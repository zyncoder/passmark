const rows = [
  ["A vendor sends 40 names", "Someone retypes them and chases missing photos", "The vendor enters them, and a photo is part of the form"],
  ["A vendor asks for more passes", "Nobody is sure how many they already have", "The limit you set stops them until you raise it"],
  ["A pass is lost", "It still gets someone in", "Cancel it, and synced phones refuse it"],
  ["Someone tries the wrong zone", "The guard has to know the badge colours", "The phone says no and names the zone"],
  ["The event is over", "Paper lists, if anyone kept them", "A scan log and CSV exports"],
]

export function Comparison() {
  return (
    <section className="py-24 md:py-32">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <h2 className="display text-[40px] md:text-[60px] max-w-[18ch]">What changes when you retire the spreadsheet</h2>
        <table className="mt-10 md:mt-14 w-full border-separate border-spacing-0 text-left max-md:block">
          <thead className="max-md:sr-only">
            <tr className="text-[17px]">
              <th scope="col" className="w-[28%] pb-4 pr-6 font-semibold">When this happens</th>
              <th scope="col" className="w-[36%] pb-4 pr-6 font-semibold">Spreadsheets and paper</th>
              <th scope="col" className="py-4 px-6 font-semibold rounded-t-3xl bg-mint-light">Zonepass</th>
            </tr>
          </thead>
          <tbody className="max-md:block md:[&_tr:last-child_td:last-child]:rounded-b-3xl">
            {rows.map(([when, before, after]) => (
              <tr key={when} className="max-md:block max-md:py-6 max-md:border-t border-neutral-200 md:[&>*]:border-t md:[&>*]:border-neutral-200 text-[17px] leading-snug align-top">
                <th scope="row" className="max-md:block md:py-5 pr-6 font-semibold max-md:text-[19px]">{when}</th>
                <td className="max-md:block max-md:mt-2 md:py-5 pr-6 text-neutral-600">
                  <span className="md:hidden font-semibold">Before: </span>{before}
                </td>
                <td className="max-md:block max-md:mt-3 max-md:rounded-2xl p-4 md:px-6 md:py-5 bg-mint-light font-medium">
                  <span className="md:hidden font-semibold">Zonepass: </span>{after}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
