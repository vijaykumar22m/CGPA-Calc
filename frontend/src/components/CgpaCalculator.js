import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Trash2, Plus, Calculator, GraduationCap, Award } from 'lucide-react';
import { toast } from '../hooks/use-toast';
import { Toaster } from './ui/toaster';
import { mockGradingSchemes } from '../utils/mockData';

const CgpaCalculator = () => {
  const [semesters, setSemesters] = useState([
    {
      id: 1,
      name: 'Semester 1',
      subjects: [
        { id: 1, name: 'Mathematics', credits: 4, grade: '', marks: '', gradePoints: 0 }
      ]
    }
  ]);
  
  const [selectedScheme, setSelectedScheme] = useState('10');
  const [inputType, setInputType] = useState('grades'); // 'grades' or 'marks'

  // Add new semester
  const addSemester = useCallback(() => {
    const newSemester = {
      id: Date.now(),
      name: `Semester ${semesters.length + 1}`,
      subjects: [
        { id: Date.now() + 1, name: '', credits: 3, grade: '', marks: '', gradePoints: 0 }
      ]
    };
    setSemesters(prev => [...prev, newSemester]);
    toast({ title: "Semester Added", description: "New semester has been added successfully!" });
  }, [semesters.length]);

  // Remove semester
  const removeSemester = useCallback((semesterId) => {
    if (semesters.length <= 1) {
      toast({ title: "Cannot Remove", description: "At least one semester is required!", variant: "destructive" });
      return;
    }
    setSemesters(prev => prev.filter(sem => sem.id !== semesterId));
    toast({ title: "Semester Removed", description: "Semester has been removed successfully!" });
  }, [semesters.length]);

  // Add subject to semester
  const addSubject = useCallback((semesterId) => {
    setSemesters(prev => prev.map(sem => 
      sem.id === semesterId 
        ? {
            ...sem,
            subjects: [...sem.subjects, {
              id: Date.now(),
              name: '',
              credits: 3,
              grade: '',
              marks: '',
              gradePoints: 0
            }]
          }
        : sem
    ));
  }, []);

  // Remove subject
  const removeSubject = useCallback((semesterId, subjectId) => {
    setSemesters(prev => prev.map(sem => 
      sem.id === semesterId
        ? {
            ...sem,
            subjects: sem.subjects.length > 1 
              ? sem.subjects.filter(sub => sub.id !== subjectId)
              : sem.subjects
          }
        : sem
    ));
  }, []);

  // Update subject
  const updateSubject = useCallback((semesterId, subjectId, field, value) => {
    setSemesters(prev => prev.map(sem => 
      sem.id === semesterId
        ? {
            ...sem,
            subjects: sem.subjects.map(sub => 
              sub.id === subjectId
                ? { ...sub, [field]: value }
                : sub
            )
          }
        : sem
    ));
  }, []);

  // Calculate grade points from marks or grade
  const calculateGradePoints = useCallback((marks, grade, scheme) => {
    const schemeData = mockGradingSchemes[scheme];
    if (!schemeData) return 0;

    if (inputType === 'marks' && marks) {
      const numMarks = parseFloat(marks);
      if (isNaN(numMarks)) return 0;
      
      for (const gradeInfo of schemeData.grades) {
        if (numMarks >= gradeInfo.minMarks && numMarks <= gradeInfo.maxMarks) {
          return gradeInfo.points;
        }
      }
    } else if (inputType === 'grades' && grade) {
      const gradeInfo = schemeData.grades.find(g => g.grade === grade.toUpperCase());
      return gradeInfo ? gradeInfo.points : 0;
    }
    
    return 0;
  }, [inputType]);

  // Calculate CGPA
  const cgpaData = useMemo(() => {
    let totalCredits = 0;
    let totalPoints = 0;
    
    semesters.forEach(semester => {
      semester.subjects.forEach(subject => {
        if (subject.credits && (subject.grade || subject.marks)) {
          const credits = parseFloat(subject.credits) || 0;
          const gradePoints = calculateGradePoints(subject.marks, subject.grade, selectedScheme);
          
          totalCredits += credits;
          totalPoints += credits * gradePoints;
        }
      });
    });

    const cgpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
    const percentage = mockGradingSchemes[selectedScheme]?.toPercentage 
      ? mockGradingSchemes[selectedScheme].toPercentage(parseFloat(cgpa))
      : 0;

    return { cgpa, percentage: percentage.toFixed(1), totalCredits, totalPoints };
  }, [semesters, selectedScheme, calculateGradePoints]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl shadow-lg">
              <GraduationCap className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              CGPA Calculator
            </h1>
          </div>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Calculate your Cumulative Grade Point Average with support for multiple grading schemes and credit systems
          </p>
        </div>

        {/* Settings Panel */}
        <Card className="mb-6 shadow-lg border-0 bg-white/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-emerald-600" />
              Settings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Grading Scheme</Label>
                <Select value={selectedScheme} onValueChange={setSelectedScheme}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4">4 Point Scale</SelectItem>
                    <SelectItem value="5">5 Point Scale</SelectItem>
                    <SelectItem value="7">7 Point Scale</SelectItem>
                    <SelectItem value="10">10 Point Scale</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Input Method</Label>
                <Select value={inputType} onValueChange={setInputType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="grades">Letter Grades</SelectItem>
                    <SelectItem value="marks">Numerical Marks</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button 
                  onClick={addSemester}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg transition-all duration-300 hover:shadow-xl"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Semester
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CGPA Display */}
        <Card className="mb-6 shadow-lg border-0 bg-gradient-to-r from-emerald-500 to-teal-500 text-white">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Award className="h-5 w-5" />
                  <span className="text-sm font-medium opacity-90">CGPA</span>
                </div>
                <div className="text-3xl font-bold">{cgpaData.cgpa}</div>
              </div>
              <div>
                <div className="text-sm font-medium opacity-90 mb-2">Percentage</div>
                <div className="text-2xl font-bold">{cgpaData.percentage}%</div>
              </div>
              <div>
                <div className="text-sm font-medium opacity-90 mb-2">Total Credits</div>
                <div className="text-2xl font-bold">{cgpaData.totalCredits}</div>
              </div>
              <div>
                <div className="text-sm font-medium opacity-90 mb-2">Grade Points</div>
                <div className="text-2xl font-bold">{cgpaData.totalPoints.toFixed(1)}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Semesters */}
        <div className="space-y-6">
          {semesters.map((semester, semIndex) => (
            <Card key={semester.id} className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-emerald-700">{semester.name}</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeSemester(semester.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {semester.subjects.map((subject, subIndex) => (
                    <div key={subject.id} className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 bg-gray-50 rounded-lg">
                      <div>
                        <Label className="text-xs">Subject Name</Label>
                        <Input
                          placeholder="e.g., Mathematics"
                          value={subject.name}
                          onChange={(e) => updateSubject(semester.id, subject.id, 'name', e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <Label className="text-xs">Credits</Label>
                        <Input
                          type="number"
                          placeholder="3"
                          value={subject.credits}
                          onChange={(e) => updateSubject(semester.id, subject.id, 'credits', e.target.value)}
                        />
                      </div>

                      {inputType === 'grades' ? (
                        <div>
                          <Label className="text-xs">Grade</Label>
                          <Select 
                            value={subject.grade} 
                            onValueChange={(value) => updateSubject(semester.id, subject.id, 'grade', value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select grade" />
                            </SelectTrigger>
                            <SelectContent>
                              {mockGradingSchemes[selectedScheme]?.grades.map(grade => (
                                <SelectItem key={grade.grade} value={grade.grade}>
                                  {grade.grade} ({grade.points} pts)
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      ) : (
                        <div>
                          <Label className="text-xs">Marks (%)</Label>
                          <Input
                            type="number"
                            placeholder="85"
                            min="0"
                            max="100"
                            value={subject.marks}
                            onChange={(e) => updateSubject(semester.id, subject.id, 'marks', e.target.value)}
                          />
                        </div>
                      )}

                      <div>
                        <Label className="text-xs">Grade Points</Label>
                        <div className="h-10 flex items-center">
                          <Badge variant="secondary" className="text-lg font-bold">
                            {calculateGradePoints(subject.marks, subject.grade, selectedScheme).toFixed(1)}
                          </Badge>
                        </div>
                      </div>

                      <div>
                        <Label className="text-xs">Weighted Points</Label>
                        <div className="h-10 flex items-center">
                          <Badge variant="outline" className="text-sm">
                            {(parseFloat(subject.credits || 0) * calculateGradePoints(subject.marks, subject.grade, selectedScheme)).toFixed(1)}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex items-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeSubject(semester.id, subject.id)}
                          className="text-red-600 hover:text-red-700"
                          disabled={semester.subjects.length <= 1}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  <Button
                    variant="outline"
                    onClick={() => addSubject(semester.id)}
                    className="w-full border-dashed border-2 hover:bg-emerald-50 hover:border-emerald-300 text-emerald-600"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Subject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Grade Scale Reference */}
        <Card className="mt-8 shadow-lg border-0 bg-white/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Grade Scale Reference ({selectedScheme} Point System)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {mockGradingSchemes[selectedScheme]?.grades.map(grade => (
                <div key={grade.grade} className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="font-bold text-lg text-emerald-700">{grade.grade}</div>
                  <div className="text-sm text-gray-600">{grade.points} pts</div>
                  <div className="text-xs text-gray-500">{grade.minMarks}-{grade.maxMarks}%</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <Toaster />
    </div>
  );
};

export default CgpaCalculator;