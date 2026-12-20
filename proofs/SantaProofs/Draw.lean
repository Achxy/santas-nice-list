/-!
# Secret Santa, Sorted — the specification and a verified checker

People are `Fin n`. A *draw* is a function `f : Fin n → Fin n` ("i gives to f i").
`forb i j = true` means "i must not give to j" (partners, last year's pair, ...).

A draw is valid when
* nobody draws themselves            (`f i ≠ i`),
* nobody draws someone off-limits     (`forb i (f i) = false`),
* nobody receives two gifts           (`f` is injective; on a finite set this makes it a permutation).

We implement a boolean checker and prove it is **sound and complete** with respect to the spec.
-/
namespace Santa

variable {n : Nat}

/-- The specification of a valid Secret Santa draw. -/
structure Valid (forb : Fin n → Fin n → Bool) (f : Fin n → Fin n) : Prop where
  noSelf : ∀ i, f i ≠ i
  noForb : ∀ i, forb i (f i) = false
  inj    : ∀ i j, f i = f j → i = j

/-- Executable checker (quadratic, which is plenty for a friend group). -/
def check (forb : Fin n → Fin n → Bool) (f : Fin n → Fin n) : Bool :=
  (List.finRange n).all (fun i =>
    (f i != i) && !(forb i (f i)) &&
    (List.finRange n).all (fun j => (f i != f j) || (i == j)))

/-- Soundness: if the checker says yes, the draw meets the specification. -/
theorem check_sound (forb : Fin n → Fin n → Bool) (f : Fin n → Fin n)
    (h : check forb f = true) : Valid forb f := by
  unfold check at h
  rw [List.all_eq_true] at h
  refine ⟨?_, ?_, ?_⟩
  · intro i
    have := h i (List.mem_finRange i)
    simp only [Bool.and_eq_true, bne_iff_ne, ne_eq] at this
    exact this.1.1
  · intro i
    have := h i (List.mem_finRange i)
    simp only [Bool.and_eq_true, Bool.not_eq_true'] at this
    exact this.1.2
  · intro i j hij
    have := h i (List.mem_finRange i)
    simp only [Bool.and_eq_true, List.all_eq_true] at this
    have hj := this.2 j (List.mem_finRange j)
    simp only [Bool.or_eq_true, bne_iff_ne, ne_eq, beq_iff_eq] at hj
    rcases hj with hj | hj
    · exact absurd hij hj
    · exact hj

/-- Completeness: every valid draw is accepted. -/
theorem check_complete (forb : Fin n → Fin n → Bool) (f : Fin n → Fin n)
    (h : Valid forb f) : check forb f = true := by
  unfold check
  rw [List.all_eq_true]
  intro i _
  simp only [Bool.and_eq_true, bne_iff_ne, ne_eq, Bool.not_eq_true', List.all_eq_true,
    Bool.or_eq_true, beq_iff_eq]
  refine ⟨⟨h.noSelf i, h.noForb i⟩, ?_⟩
  intro j _
  by_cases hij : f i = f j
  · exact Or.inr (h.inj i j hij)
  · exact Or.inl hij

theorem check_iff (forb : Fin n → Fin n → Bool) (f : Fin n → Fin n) :
    check forb f = true ↔ Valid forb f :=
  ⟨check_sound forb f, check_complete forb f⟩

/-! ## Impossibility certificates (the easy half of Hall's theorem)

If some group `A` of givers has, between them, fewer allowed recipients than people,
no valid draw can exist. The app returns such an `A` to explain *why* a draw is impossible,
and Lean checks the explanation. -/

/-- `j` is an allowed recipient for `i`. -/
def allowed (forb : Fin n → Fin n → Bool) (i j : Fin n) : Bool := (j != i) && !(forb i j)

/-- Everyone some member of `A` may give to. -/
def recipients (forb : Fin n → Fin n → Bool) (A : List (Fin n)) : List (Fin n) :=
  (List.finRange n).filter (fun j => A.any (fun i => allowed forb i j))

/-- Checker for an impossibility certificate. -/
def checkHall (forb : Fin n → Fin n → Bool) (A : List (Fin n)) : Bool :=
  decide A.Nodup && decide ((recipients forb A).length < A.length)

/-- Pigeonhole on lists: an injective map of a duplicate-free list into `m`
cannot have more points than `m`. -/
theorem pigeonhole {α β : Type} [DecidableEq β] (g : α → β) :
    ∀ (A : List α) (m : List β), A.Nodup →
      (∀ a ∈ A, ∀ b ∈ A, g a = g b → a = b) → (∀ a ∈ A, g a ∈ m) → A.length ≤ m.length
  | [], _, _, _, _ => Nat.zero_le _
  | a :: t, m, hnd, hinj, hmem => by
    have ha : g a ∈ m := hmem a (List.mem_cons_self ..)
    have hnd' := List.nodup_cons.mp hnd
    have ih := pigeonhole g t (m.erase (g a)) hnd'.2
      (fun x hx y hy hxy => hinj x (List.mem_cons_of_mem _ hx) y (List.mem_cons_of_mem _ hy) hxy)
      (by
        intro x hx
        have hxa : g x ≠ g a := by
          intro e
          have := hinj x (List.mem_cons_of_mem _ hx) a (List.mem_cons_self ..) e
          subst this
          exact hnd'.1 hx
        exact (List.mem_erase_of_ne hxa).mpr (hmem x (List.mem_cons_of_mem _ hx)))
    rw [List.length_erase_of_mem ha] at ih
    have : 0 < m.length := List.length_pos_of_mem ha
    simp only [List.length_cons]
    omega

/-- **Impossibility theorem.** A checked certificate means no valid draw exists. -/
theorem checkHall_sound (forb : Fin n → Fin n → Bool) (A : List (Fin n))
    (h : checkHall forb A = true) : ¬ ∃ f, Valid forb f := by
  rintro ⟨f, hf⟩
  unfold checkHall at h
  simp only [Bool.and_eq_true, decide_eq_true_eq] at h
  have hle := pigeonhole f A (recipients forb A) h.1
    (fun a _ b _ e => hf.inj a b e)
    (by
      intro a ha
      unfold recipients
      rw [List.mem_filter]
      refine ⟨List.mem_finRange _, ?_⟩
      rw [List.any_eq_true]
      refine ⟨a, ha, ?_⟩
      unfold allowed
      simp only [Bool.and_eq_true, bne_iff_ne, ne_eq, Bool.not_eq_true']
      exact ⟨hf.noSelf a, hf.noForb a⟩)
  omega

end Santa
