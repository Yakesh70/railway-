import { ScrollArea } from '@/components/ui/scroll-area';

interface Incident {
  id: string;
  type: string;
  location: string;
  time: string;
}

const mockIncidents: Incident[] = [
  { id: '1', type: 'Intrusion detected', location: 'Loading Bay A', time: '09:34:22' },
  { id: '2', type: 'Person detected', location: 'Entrance', time: '09:20:17' },
  { id: '3', type: 'Motion detected', location: 'Luggage Area', time: '09:08:03' },
];

const IncidentsSidebar = () => {
  return (
    <div className="w-80 bg-sidebar border-l border-border h-screen flex flex-col">
      {/* Incidents List */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-base font-semibold text-foreground">Incidents</h3>
        </div>
        <ScrollArea className="flex-1">
          <div className="px-6 py-2 space-y-3">
            {mockIncidents.map((incident) => (
              <div
                key={incident.id}
                className="py-3 border-b border-border last:border-0 cursor-pointer hover:bg-muted/30 -mx-2 px-2 rounded transition-colors"
              >
                <div className="font-medium text-sm text-foreground mb-1">{incident.type}</div>
                <div className="text-xs text-muted-foreground">{incident.location}</div>
                <div className="text-xs text-muted-foreground mt-1">{incident.time}</div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Camera Details */}
      <div className="border-t border-border px-6 py-4">
        <h3 className="text-base font-semibold text-foreground mb-4">Camera Details</h3>
        <div className="space-y-2 text-sm">
          <div>
            <div className="text-muted-foreground">Camera ID</div>
            <div className="text-foreground">—</div>
          </div>
          <div>
            <div className="text-muted-foreground">Location</div>
            <div className="text-foreground">Loading Bay A</div>
          </div>
          <div>
            <div className="text-muted-foreground">Model</div>
            <div className="text-foreground">AXIS:Q1941-E</div>
          </div>
          <div>
            <div className="text-muted-foreground">Focal length</div>
            <div className="text-foreground">4mm</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncidentsSidebar;
