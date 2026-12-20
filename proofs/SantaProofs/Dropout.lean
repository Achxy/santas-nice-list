/-!
# Late dropouts without a re-draw

Priya drops out on 23 December. Re-drawing would tell everyone their old assignment is void,
and it would throw away the gifts people already bought. Instead, the person who drew Priya
(`g`) quietly takes over Priya's recipient (`f x`). Nobody else's assignment changes.

We prove this *splice* keeps the draw valid exactly when Priya and `g` were not drawing
each other, and the new pair is allowed. Otherwise `g` would draw themselves, and the
app falls back to re-drawing a small pocket of people.

People are natural-number ids; the group is a duplicate-free list `S`.
-/
namespace Santa.Dropout

/-- A valid draw on the group `S`. -/
structure ValidOn (S : List Nat) (forb : Nat → Nat → Bool) (f : Nat → Nat) : Prop where
  closed : ∀ y ∈ S, f y ∈ S
  noSelf : ∀ y ∈ S, f y ≠ y
  noForb : ∀ y ∈ S, forb y (f y) = false
  inj    : ∀ y ∈ S, ∀ z ∈ S, f y = f z → y = z

/-- `g` (who drew the dropout `x`) inherits `x`'s recipient. -/
def splice (f : Nat → Nat) (x g : Nat) : Nat → Nat :=
  fun y => if y = g then f x else f y

/-- **Splice theorem.** If `x` leaves, `g` drew `x`, `x` was not drawing `g`, and `g` may give
to `x`'s recipient, then the spliced draw is valid on the remaining group. -/
theorem splice_valid (S : List Nat) (forb : Nat → Nat → Bool) (f : Nat → Nat)
    (x g : Nat) (hS : S.Nodup) (hf : ValidOn S forb f)
    (hx : x ∈ S) (hg : g ∈ S) (hgx : f g = x) (hno2 : f x ≠ g)
    (hallow : forb g (f x) = false) :
    ValidOn (S.erase x) forb (splice f x g) := by
  have mem' : ∀ y, y ∈ S.erase x ↔ y ≠ x ∧ y ∈ S := fun y => hS.mem_erase_iff
  have fx_ne_x : f x ≠ x := hf.noSelf x hx
  -- anyone other than g never pointed at x
  have other_ne : ∀ y ∈ S, y ≠ g → f y ≠ x := by
    intro y hy hyg e
    exact hyg (hf.inj y hy g hg (e.trans hgx.symm))
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro y hy
    have ⟨_, hyS⟩ := (mem' y).mp hy
    unfold splice
    split
    · exact (mem' _).mpr ⟨fx_ne_x, hf.closed x hx⟩
    · rename_i hyg
      exact (mem' _).mpr ⟨other_ne y hyS hyg, hf.closed y hyS⟩
  · intro y hy
    have ⟨_, hyS⟩ := (mem' y).mp hy
    unfold splice
    split
    · rename_i hyg; subst hyg; exact hno2
    · exact hf.noSelf y hyS
  · intro y hy
    have ⟨_, hyS⟩ := (mem' y).mp hy
    unfold splice
    split
    · rename_i hyg; subst hyg; exact hallow
    · exact hf.noForb y hyS
  · intro y hy z hz e
    have ⟨hyx, hyS⟩ := (mem' y).mp hy
    have ⟨hzx, hzS⟩ := (mem' z).mp hz
    unfold splice at e
    by_cases hyg : y = g <;> by_cases hzg : z = g <;> simp only [hyg, hzg, ite_true, ite_false] at e
    · exact hyg.trans hzg.symm
    · exact absurd (hf.inj x hx z hzS e).symm hzx
    · exact absurd (hf.inj y hyS x hx e) hyx
    · exact hf.inj y hyS z hzS e

/-- **Why the 2-cycle case is excluded.** If `x` and `g` were drawing each other,
the splice would make `g` draw themselves. -/
theorem splice_twoCycle_fails (f : Nat → Nat) (x g : Nat) (h : f x = g) :
    splice f x g g = g := by
  simp [splice, h]

/-- Only one person's assignment changes: everyone except `g` keeps their recipient. -/
theorem splice_minimal (f : Nat → Nat) (x g y : Nat) (hy : y ≠ g) :
    splice f x g y = f y := by
  simp [splice, hy]

end Santa.Dropout
