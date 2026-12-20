// A tempting "convenience" rule some apps ship: the organiser can see the draw.
permit (principal, action == Santa::Action::"ReadAssignment", resource)
when { resource.giver == principal || resource.group.organizer == principal };
