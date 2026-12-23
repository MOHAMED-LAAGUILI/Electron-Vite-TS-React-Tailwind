/** Label and value pairs. Rows without a value are left out. */
export function DetailList({ items }: { items: [label: string, value: string | null][] }) {
   return (
      <dl className="grid grid-cols-[minmax(8rem,auto)_1fr] gap-x-6 gap-y-2 text-sm">
         {items
            .filter(([, value]) => value !== null)
            .map(([label, value]) => (
               <div
                  key={label}
                  className="col-span-2 grid grid-cols-subgrid"
               >
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 wrap-break-word select-text">{value}</dd>
               </div>
            ))}
      </dl>
   );
}
