// Who may see what in a Secret Santa group. Enforced by Amazon Verified Permissions.

// 1. You can read an assignment only if you are its giver.
@id("giver-reads-own-assignment")
permit (principal, action == Santa::Action::"ReadAssignment", resource)
when { resource.giver == principal };

// 2. Belt and braces: nobody else can, organiser included. Forbid always beats permit.
@id("nobody-else-reads-assignments")
forbid (principal, action == Santa::Action::"ReadAssignment", resource)
unless { resource.giver == principal };

// 3. Members can see the group and edit their own wishlist.
@id("members-view-group")
permit (principal, action in [Santa::Action::"ViewGroup", Santa::Action::"EditWishlist"], resource)
when { resource.members.contains(principal) || resource.organizer == principal };

// 4. Only the organiser runs the draw and records dropouts.
@id("organiser-runs-draw")
permit (principal, action in [Santa::Action::"RunDraw", Santa::Action::"MarkDropout"], resource)
when { resource.organizer == principal };
