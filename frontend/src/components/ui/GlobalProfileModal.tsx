/**
 * GlobalProfileModal — mounted ONCE at app root.
 * Reads state from ProfileModalContext and renders StudentProfileModal.
 * All dashboards share this single modal instance.
 */
import React from 'react';
import { StudentProfileModal } from '../profile/StudentProfileModal';
import { useProfileModal } from '../../context/ProfileModalContext';

export function GlobalProfileModal() {
  const { state, closeProfile } = useProfileModal();

  return (
    <StudentProfileModal
      isOpen={state.isOpen}
      onClose={closeProfile}
      studentId={state.studentId}
      initialData={state.initialData}
    />
  );
}
