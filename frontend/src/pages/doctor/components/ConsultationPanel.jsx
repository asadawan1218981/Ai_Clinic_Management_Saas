import { useState } from 'react';
import { useGetAIAssistMutation, useCreatePrescriptionMutation, useGetPatientHistoryQuery } from '../../../store/api/apiSlice';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { ArrowLeft, Sparkles, Download, History } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export const ConsultationPanel = ({ appointment, onComplete }) => {
  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [medications, setMedications] = useState([{ name: '', dosage: '', frequency: '' }]);
  const [notes, setNotes] = useState('');

  const [getAIAssist, { data: aiResponse, isLoading: gettingAI }] = useGetAIAssistMutation();
  const [createPrescription, { isLoading: creating }] = useCreatePrescriptionMutation();
  const { data: historyResponse, isLoading: historyLoading } = useGetPatientHistoryQuery(appointment.patientId._id);

  const history = historyResponse?.data?.prescriptions || [];
  const aiSuggestion = aiResponse?.data?.suggestion;

  const handleAI = async () => {
    if (!symptoms) return toast.error('Please enter symptoms first');
    try {
      await getAIAssist({ patientId: appointment.patientId._id, currentSymptoms: symptoms }).unwrap();
      toast.success('AI analysis generated');
    } catch (err) {
      console.error('AI Assist Error Payload:', err);
      const errorMsg = err?.data?.message || err?.error || 'Failed to get AI assistance';
      toast.error(`AI Error: ${errorMsg}`);
    }
  };

  const handleMedChange = (index, field, value) => {
    const newMeds = [...medications];
    newMeds[index][field] = value;
    setMedications(newMeds);
  };

  const addMedication = () => setMedications([...medications, { name: '', dosage: '', frequency: '' }]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await createPrescription({
        appointmentId: appointment._id,
        patientId: appointment.patientId._id,
        diagnosis,
        medications,
        notes
      }).unwrap();
      
      const pdfUrl = response.data?.prescription?.pdfUrl;
      toast.success('Prescription generated successfully!');
      
      if (pdfUrl) {
        window.open(pdfUrl, '_blank');
      }

      onComplete();
    } catch (err) {
      console.error('Create Prescription Error Payload:', err);
      const errorMsg = err?.data?.message || err?.error || 'Failed to create prescription';
      toast.error(`Prescription Error: ${errorMsg}`);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center space-x-4 bg-card p-4 rounded-lg border shadow-sm">
        <Button variant="ghost" size="icon" onClick={onComplete} className="hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-2xl font-bold">Consultation: {appointment.patientId.profile?.firstName} {appointment.patientId.profile?.lastName}</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: AI & Symptoms & History */}
        <div className="space-y-6 lg:col-span-1">
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Gemini AI Assistant
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <textarea 
                className="w-full h-24 p-2 text-sm border rounded-md resize-none bg-background focus:ring-1 focus:ring-primary shadow-inner"
                placeholder="Enter current symptoms..."
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
              />
              <Button onClick={handleAI} disabled={gettingAI || !symptoms} className="w-full transition-transform hover:scale-[1.02]">
                {gettingAI ? 'Analyzing...' : 'Generate Suggestions'}
              </Button>
              {aiSuggestion && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 p-4 bg-background/95 backdrop-blur-sm rounded-md text-sm whitespace-pre-wrap border shadow-sm max-h-[400px] overflow-y-auto font-sans leading-relaxed text-foreground"
                >
                  {/* Using dangerous react markdown rendering or just text since we ask for markdown. For now, white-space pre-wrap works. */}
                  {aiSuggestion}
                </motion.div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-2 border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <History className="h-4 w-4" /> Patient History
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 px-2 h-64 overflow-y-auto">
              {historyLoading ? (
                <div className="animate-pulse space-y-3 px-2">
                  <div className="h-16 bg-muted rounded"></div>
                  <div className="h-16 bg-muted rounded"></div>
                </div>
              ) : history.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No previous history available.</p>
              ) : (
                <div className="space-y-3 px-2">
                  {history.map((record, i) => (
                    <div key={i} className="p-3 border rounded-lg bg-muted/20 text-sm">
                      <div className="font-semibold text-primary mb-1">{new Date(record.createdAt).toLocaleDateString()}</div>
                      <div className="font-medium">Dx: {record.diagnosis}</div>
                      {record.pdfUrl && (
                        <a href={record.pdfUrl} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline inline-flex items-center gap-1 mt-2">
                          <Download className="w-3 h-3" /> View Prescription
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Prescription Form */}
        <Card className="lg:col-span-2 shadow-sm border-t-4 border-t-primary">
          <CardHeader>
            <CardTitle>Write Prescription</CardTitle>
          </CardHeader>
          <CardContent>
            <form id="prescription-form" onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Diagnosis</label>
                <Input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} required placeholder="e.g. Acute Bronchitis" />
              </div>

              <div className="space-y-4 bg-muted/20 p-4 rounded-lg border">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium">Medications</label>
                  <Button type="button" variant="outline" size="sm" onClick={addMedication} className="bg-background">
                    + Add Med
                  </Button>
                </div>
                {medications.map((med, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={idx} 
                    className="grid grid-cols-12 gap-2"
                  >
                    <div className="col-span-5"><Input placeholder="Medicine Name" value={med.name} onChange={(e) => handleMedChange(idx, 'name', e.target.value)} required /></div>
                    <div className="col-span-3"><Input placeholder="Dosage (e.g. 500mg)" value={med.dosage} onChange={(e) => handleMedChange(idx, 'dosage', e.target.value)} required /></div>
                    <div className="col-span-4"><Input placeholder="Frequency (e.g. 1-0-1)" value={med.frequency} onChange={(e) => handleMedChange(idx, 'frequency', e.target.value)} required /></div>
                  </motion.div>
                ))}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Clinical Notes (Internal)</label>
                <textarea 
                  className="w-full h-24 p-2 text-sm border rounded-md resize-none bg-background focus:ring-1 focus:ring-primary shadow-inner"
                  value={notes}
                  placeholder="Additional observations..."
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </form>
          </CardContent>
          <CardFooter className="flex justify-end gap-3 border-t pt-6 bg-muted/10 rounded-b-lg">
            <Button variant="outline" onClick={onComplete}>Cancel</Button>
            <Button form="prescription-form" type="submit" disabled={creating} className="transition-transform hover:scale-105">
              {creating ? 'Generating PDF...' : 'Finalize & Generate PDF'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </motion.div>
  );
};
