// The property we prove: the ONLY way to read an assignment is to be its giver.
// Cedar Analysis checks our real policy set is no more permissive than this one.
permit (principal, action == Santa::Action::"ReadAssignment", resource)
when { resource.giver == principal };
