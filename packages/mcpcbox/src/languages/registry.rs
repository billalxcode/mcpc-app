use std::collections::HashMap;
use std::sync::Arc;

use super::c::CDriver;
use super::cpp::CppDriver;
use super::go::GoDriver;
use super::java::JavaDriver;
use super::pypy::PyPyDriver;
use super::python::PythonDriver;
use super::rust::RustDriver;
use super::LanguageDriver;

#[derive(Clone)]
pub struct LanguageRegistry {
    drivers: HashMap<&'static str, Arc<dyn LanguageDriver>>,
}

impl LanguageRegistry {
    pub fn default_registry() -> Self {
        let mut drivers: HashMap<&'static str, Arc<dyn LanguageDriver>> = HashMap::new();
        let list: Vec<Arc<dyn LanguageDriver>> = vec![
            Arc::new(CppDriver { code: "cpp17", std_flag: "-std=c++17" }),
            Arc::new(CppDriver { code: "cpp20", std_flag: "-std=c++20" }),
            Arc::new(CppDriver { code: "cpp23", std_flag: "-std=c++23" }),
            Arc::new(CDriver),
            Arc::new(PythonDriver),
            Arc::new(PyPyDriver),
            Arc::new(RustDriver),
            Arc::new(GoDriver),
            Arc::new(JavaDriver),
        ];
        for driver in list {
            drivers.insert(driver.code(), driver);
        }
        Self { drivers }
    }

    pub fn get(&self, code: &str) -> Option<Arc<dyn LanguageDriver>> {
        self.drivers.get(code).cloned()
    }

    pub fn supported_codes(&self) -> Vec<&'static str> {
        let mut codes: Vec<&'static str> = self.drivers.keys().copied().collect();
        codes.sort_unstable();
        codes
    }
}
