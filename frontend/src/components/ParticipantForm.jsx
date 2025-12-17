import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

function ParticipantForm({ onAdd }) {
  const { register, handleSubmit, reset } = useForm();

  const onSubmit = (data) => {
    if (!data.name || !data.email) {
      toast.error('Заполните имя и email');
      return;
    }
    onAdd(data);
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mb-4">
      <input {...register('name')} placeholder="Имя" />
      <input {...register('email')} placeholder="Email" type="email" />
      <input {...register('wishes')} placeholder="Пожелания (опционально)" />
      <button type="submit">Добавить участника</button>
    </form>
  );
}

export default ParticipantForm;